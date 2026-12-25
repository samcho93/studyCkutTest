// 브라우저 내장 컴파일러로 C 코드를 컴파일·실행합니다.
//
// - Clang/LLVM의 WebAssembly 빌드(@yowasp/clang)를 CDN에서 불러와
//   Web Worker에서 실행하고, C17(-std=c17 -Wall -lm)로 wasm32-wasi
//   실행 파일을 만든 뒤 WASI 호스트(@bjorn3/browser_wasi_shim)로
//   브라우저 안에서 바로 실행합니다. 작성한 코드와 입력값은 외부로
//   전송되지 않습니다.
// - 컴파일러 본체(약 20MB 압축)는 페이지 로드 후 백그라운드로 미리
//   불러오며, 이후에는 브라우저 캐시를 씁니다. 준비 상태는
//   onCompilerStatus로 구독할 수 있습니다.
// - 실행은 5초 시간 제한이 있습니다. 초과하면 워커를 종료해 중단하고,
//   새 워커를 만들어 다음 실행을 준비합니다.
// - 파일 입출력은 실행마다 새로 만드는 메모리 파일시스템 안에서만
//   동작합니다. 실행이 끝나면 파일은 남지 않습니다.
// - 32비트(wasm32) 환경이라 long과 포인터는 4바이트입니다.

// jsDelivr가 실패하면 unpkg로 폴백한다 (둘 다 CORS * 실측).
const CDN_SOURCES = [
  {
    clang:
      "https://cdn.jsdelivr.net/npm/@yowasp/clang@21.1.4-3/gen/bundle.js",
    shim: "https://cdn.jsdelivr.net/npm/@bjorn3/browser_wasi_shim@0.4.2/dist/index.js",
  },
  {
    clang: "https://unpkg.com/@yowasp/clang@21.1.4-3/gen/bundle.js",
    shim: "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/index.js",
  },
];

export type CompilerStatus =
  | { state: "loading"; percent: number | null }
  | { state: "ready" }
  | { state: "error" };

export interface CompileOutcome {
  /** 컴파일 성공 여부. 로드 실패 등 실행 자체가 불가능하면 error가 채워진다. */
  ok: boolean;
  compileLog: string;
  error: string | null;
}

export interface ExecOutcome {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  /** 세그폴트 등 비정상 종료. */
  trap: boolean;
  execTimeMs: number | null;
  error: string | null;
}

const LOAD_ERROR_MESSAGE =
  "내장 컴파일러를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.";
const RUN_TIMEOUT_MS = 5000;
const COMPILE_TIMEOUT_MS = 120000;

// 워커 코드. 모듈 워커로 CDN의 Clang 번들과 WASI shim을 직접 불러온다.
const WORKER_SOURCE = `
const CDN_SOURCES = ${JSON.stringify(CDN_SOURCES)};
const OUTPUT_CAP = 200000;

let clangMod = null;
let shimMod = null;
let loadPromise = null;
let compiledModule = null;

const progressBySource = new Map();
let lastPercent = -1;
function onFetchProgress(event) {
  progressBySource.set(event.source, {
    done: event.doneLength,
    total: event.totalLength,
  });
  let done = 0;
  let total = 0;
  for (const v of progressBySource.values()) {
    done += v.done;
    total += v.total;
  }
  if (total > 0) {
    const percent = Math.min(100, Math.floor((done / total) * 100));
    if (percent !== lastPercent) {
      lastPercent = percent;
      postMessage({ type: "progress", percent });
    }
  }
}

function loadToolchain() {
  if (!loadPromise) {
    loadPromise = (async () => {
      let lastError = null;
      for (const source of CDN_SOURCES) {
        try {
          const [clang, shim] = await Promise.all([
            import(source.clang),
            import(source.shim),
          ]);
          // 컴파일러 리소스(수십 MB)를 미리 받아 캐시에 넣는다.
          // 리소스는 번들 URL 기준 상대 경로로 받아오므로 CDN이 함께 바뀐다.
          await clang.commands.clang(["--version"], {}, {
            stdout: () => {},
            stderr: () => {},
            fetchProgress: onFetchProgress,
          });
          clangMod = clang;
          shimMod = shim;
          return;
        } catch (e) {
          lastError = e;
          progressBySource.clear();
          lastPercent = -1;
        }
      }
      throw lastError ?? new Error("컴파일러를 불러오지 못했어요.");
    })();
    loadPromise.catch(() => {
      loadPromise = null;
    });
  }
  return loadPromise;
}

async function compile(code) {
  await loadToolchain();
  const dec = new TextDecoder();
  let log = "";
  const collect = (bytes) => {
    if (bytes) log += dec.decode(bytes, { stream: true });
  };
  let tree = null;
  let exitCode = 0;
  try {
    tree = await clangMod.commands.clang(
      ["-std=c17", "-Wall", "-fno-color-diagnostics", "main.c", "-lm", "-o", "main.wasm"],
      { "main.c": code },
      { stdout: collect, stderr: collect, fetchProgress: onFetchProgress },
    );
  } catch (e) {
    exitCode = typeof e?.code === "number" ? e.code : 1;
    tree = e?.files ?? null;
  }
  log += dec.decode();
  const wasm = tree ? tree["main.wasm"] : null;
  if (exitCode !== 0 || !(wasm instanceof Uint8Array)) {
    compiledModule = null;
    return { ok: false, compileLog: log.trimEnd() };
  }
  compiledModule = await WebAssembly.compile(wasm);
  return { ok: true, compileLog: log.trimEnd() };
}

async function run(stdin) {
  if (!compiledModule) throw new Error("컴파일된 프로그램이 없어요.");
  const { WASI, File, OpenFile, ConsoleStdout, PreopenDirectory } = shimMod;
  const makeCapture = () => {
    const dec = new TextDecoder();
    let text = "";
    let truncated = false;
    const fd = new ConsoleStdout((bytes) => {
      if (truncated) return;
      text += dec.decode(bytes, { stream: true });
      if (text.length > OUTPUT_CAP) {
        text = text.slice(0, OUTPUT_CAP);
        truncated = true;
      }
    });
    return {
      fd,
      finish: () => {
        text += dec.decode();
        return truncated
          ? text + "\\n…(출력이 너무 많아 일부만 표시해요)"
          : text;
      },
    };
  };
  const outCap = makeCapture();
  const errCap = makeCapture();
  const stdinFd = new OpenFile(new File(new TextEncoder().encode(stdin)));
  // 실행마다 빈 메모리 파일시스템을 준다 (파일 입출력 문제용).
  const root = new PreopenDirectory(".", new Map());
  const wasi = new WASI(["main"], [], [stdinFd, outCap.fd, errCap.fd, root]);
  const instance = await WebAssembly.instantiate(compiledModule, {
    wasi_snapshot_preview1: wasi.wasiImport,
  });
  const started = performance.now();
  let exitCode = null;
  let trap = false;
  try {
    exitCode = wasi.start(instance);
  } catch (e) {
    if (e && typeof e.code === "number") {
      exitCode = e.code;
    } else {
      trap = true;
    }
  }
  return {
    stdout: outCap.finish(),
    stderr: errCap.finish(),
    exitCode,
    trap,
    execTimeMs: performance.now() - started,
  };
}

onmessage = async (event) => {
  const msg = event.data;
  try {
    if (msg.type === "preload") {
      await loadToolchain();
      postMessage({ type: "ready" });
    } else if (msg.type === "compile") {
      const r = await compile(msg.code);
      postMessage({ type: "compiled", id: msg.id, ok: r.ok, compileLog: r.compileLog });
    } else if (msg.type === "run") {
      const r = await run(msg.stdin);
      postMessage({ type: "run-done", id: msg.id, ...r });
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (msg.type === "preload") {
      postMessage({ type: "load-error", message });
    } else {
      postMessage({ type: "job-error", id: msg.id, message });
    }
  }
};
`;

let worker: Worker | null = null;
let status: CompilerStatus = { state: "loading", percent: null };
const listeners = new Set<(s: CompilerStatus) => void>();
let readyPromise: Promise<void> | null = null;
let readyResolve: (() => void) | null = null;
let readyReject: ((e: Error) => void) | null = null;
let nextId = 1;
const pending = new Map<
  number,
  { resolve: (msg: Record<string, unknown>) => void; reject: (e: Error) => void }
>();
// 컴파일·실행 작업을 한 줄로 세워 워커 상태(컴파일된 모듈)가 섞이지 않게 한다.
let jobChain: Promise<unknown> = Promise.resolve();

function setStatus(next: CompilerStatus) {
  status = next;
  for (const cb of listeners) cb(next);
}

export function onCompilerStatus(
  cb: (s: CompilerStatus) => void,
): () => void {
  listeners.add(cb);
  cb(status);
  return () => listeners.delete(cb);
}

function spawnWorker() {
  const blob = new Blob([WORKER_SOURCE], { type: "text/javascript" });
  const url = URL.createObjectURL(blob);
  worker = new Worker(url, { type: "module" });
  URL.revokeObjectURL(url);
  readyPromise = new Promise<void>((resolve, reject) => {
    readyResolve = resolve;
    readyReject = reject;
  });
  // 구독자가 없을 때의 unhandled rejection 방지. 실제 대기자에게는 그대로 전달된다.
  readyPromise.catch(() => {});
  setStatus({ state: "loading", percent: null });
  worker.onmessage = (event: MessageEvent) => {
    const msg = event.data as Record<string, unknown>;
    if (msg.type === "progress") {
      if (status.state === "loading") {
        setStatus({ state: "loading", percent: msg.percent as number });
      }
    } else if (msg.type === "ready") {
      setStatus({ state: "ready" });
      readyResolve?.();
    } else if (msg.type === "load-error") {
      setStatus({ state: "error" });
      readyReject?.(new Error(String(msg.message ?? LOAD_ERROR_MESSAGE)));
    } else if (
      msg.type === "compiled" ||
      msg.type === "run-done" ||
      msg.type === "job-error"
    ) {
      const entry = pending.get(msg.id as number);
      if (!entry) return;
      pending.delete(msg.id as number);
      if (msg.type === "job-error") {
        entry.reject(new Error(String(msg.message ?? "컴파일러 오류")));
      } else {
        entry.resolve(msg);
      }
    }
  };
  worker.onerror = () => {
    if (status.state === "loading") {
      setStatus({ state: "error" });
      readyReject?.(new Error(LOAD_ERROR_MESSAGE));
    }
    for (const entry of pending.values()) {
      entry.reject(new Error(LOAD_ERROR_MESSAGE));
    }
    pending.clear();
  };
  worker.postMessage({ type: "preload" });
}

function killWorker() {
  worker?.terminate();
  worker = null;
  readyPromise = null;
  readyResolve = null;
  readyReject = null;
  pending.clear();
}

/** 페이지 로드 후 백그라운드로 컴파일러를 미리 불러온다. */
export function preloadCompiler() {
  if (!worker) spawnWorker();
}

/** 로드 실패 시 다시 시도한다. */
export function retryCompiler() {
  killWorker();
  spawnWorker();
}

async function ensureReady(): Promise<void> {
  if (!worker) spawnWorker();
  await readyPromise;
}

function sendJob(
  msg: Record<string, unknown>,
  timeoutMs: number,
): Promise<Record<string, unknown> | "timeout"> {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve("timeout");
    }, timeoutMs);
    pending.set(id, {
      resolve: (m) => {
        clearTimeout(timer);
        resolve(m);
      },
      reject: (e) => {
        clearTimeout(timer);
        reject(e);
      },
    });
    worker?.postMessage({ ...msg, id });
  });
}

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = jobChain.then(job, job);
  jobChain = run.catch(() => {});
  return run;
}

/** 코드를 한 번 컴파일한다. 성공하면 runCompiled로 여러 번 실행할 수 있다. */
export function compileCode(code: string): Promise<CompileOutcome> {
  return enqueue(async () => {
    try {
      await ensureReady();
    } catch {
      return { ok: false, compileLog: "", error: LOAD_ERROR_MESSAGE };
    }
    let msg: Record<string, unknown> | "timeout";
    try {
      msg = await sendJob({ type: "compile", code }, COMPILE_TIMEOUT_MS);
    } catch {
      return { ok: false, compileLog: "", error: LOAD_ERROR_MESSAGE };
    }
    if (msg === "timeout") {
      killWorker();
      spawnWorker();
      return {
        ok: false,
        compileLog: "",
        error: "컴파일이 너무 오래 걸려 중단됐어요. 다시 실행해 주세요.",
      };
    }
    return {
      ok: msg.ok === true,
      compileLog: String(msg.compileLog ?? ""),
      error: null,
    };
  });
}

/** compileCode로 컴파일한 프로그램을 입력 하나로 실행한다 (5초 제한). */
export function runCompiled(stdin: string): Promise<ExecOutcome> {
  return enqueue(async () => {
    const base: ExecOutcome = {
      stdout: "",
      stderr: "",
      exitCode: null,
      timedOut: false,
      trap: false,
      execTimeMs: null,
      error: null,
    };
    try {
      await ensureReady();
    } catch {
      return { ...base, error: LOAD_ERROR_MESSAGE };
    }
    let msg: Record<string, unknown> | "timeout";
    try {
      msg = await sendJob({ type: "run", stdin }, RUN_TIMEOUT_MS);
    } catch {
      return { ...base, error: LOAD_ERROR_MESSAGE };
    }
    if (msg === "timeout") {
      // 무한 반복문 등: 워커를 종료해 중단하고 다음 실행을 위해 새로 준비한다.
      killWorker();
      spawnWorker();
      return { ...base, timedOut: true, execTimeMs: RUN_TIMEOUT_MS };
    }
    return {
      stdout: String(msg.stdout ?? "").replace(/\n$/, ""),
      stderr: String(msg.stderr ?? "").replace(/\n$/, ""),
      exitCode: typeof msg.exitCode === "number" ? msg.exitCode : null,
      timedOut: false,
      trap: msg.trap === true,
      execTimeMs:
        typeof msg.execTimeMs === "number" ? msg.execTimeMs : null,
      error: null,
    };
  });
}
