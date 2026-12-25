// 브라우저에서 직접 호출하는 실제 C 컴파일·실행 (Wandbox, GCC 13.2.0, C17).
// GitHub Pages 오리진에서 CORS(Access-Control-Allow-Origin: *)로 동작함을
// 2026-12-25에 실측해 선택했습니다. 실행 버튼을 누르면 작성한 코드와
// 입력값이 외부 컴파일 서비스(Wandbox)로 전송됩니다.

export interface RunResult {
  ok: boolean;
  didExecute: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  compileLog: string;
  execTimeMs: number | null;
  error: string | null;
}

const WANDBOX_URL = "https://wandbox.org/api/compile.json";

interface WandboxResult {
  status?: string;
  signal?: string;
  compiler_output?: string;
  compiler_error?: string;
  compiler_message?: string;
  program_output?: string;
  program_error?: string;
  program_message?: string;
}

const COMPILE_ERROR_RE =
  /: error:|collect2: error|undefined reference|ld: error|error: ld returned/;

export async function runCode(code: string, stdin: string): Promise<RunResult> {
  let res: Response;
  try {
    res = await fetch(WANDBOX_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        code,
        compiler: "gcc-13.2.0-c",
        stdin,
        options: "warning,c17",
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch (e) {
    const timedOut =
      e instanceof DOMException &&
      (e.name === "TimeoutError" || e.name === "AbortError");
    return {
      ok: false,
      didExecute: false,
      exitCode: null,
      stdout: "",
      stderr: "",
      compileLog: "",
      execTimeMs: null,
      error: timedOut
        ? "실행 시간이 너무 오래 걸려 중단됐어요. 무한 반복문이 없는지 확인하고 다시 실행해 주세요."
        : "컴파일 서비스(Wandbox)에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 실행해 주세요.",
    };
  }
  if (!res.ok) {
    return {
      ok: false,
      didExecute: false,
      exitCode: null,
      stdout: "",
      stderr: "",
      compileLog: "",
      execTimeMs: null,
      error: `컴파일 서비스(Wandbox)가 응답하지 않았어요 (HTTP ${res.status}). 잠시 후 다시 실행해 주세요.`,
    };
  }
  let data: WandboxResult;
  try {
    data = (await res.json()) as WandboxResult;
  } catch {
    return {
      ok: false,
      didExecute: false,
      exitCode: null,
      stdout: "",
      stderr: "",
      compileLog: "",
      execTimeMs: null,
      error:
        "컴파일 서비스(Wandbox) 응답을 읽지 못했어요. 잠시 후 다시 실행해 주세요.",
    };
  }

  const compileLog = (data.compiler_message ?? "").trimEnd();
  const compileFailed = COMPILE_ERROR_RE.test(compileLog);
  const exitCode =
    data.status !== undefined && data.status !== ""
      ? Number(data.status)
      : null;
  const signal = (data.signal ?? "").trim();
  const killed = exitCode === 137 || signal !== "";
  return {
    ok: !compileFailed && exitCode === 0,
    didExecute: !compileFailed,
    exitCode: Number.isNaN(exitCode) ? null : exitCode,
    stdout: (data.program_output ?? "").replace(/\n$/, ""),
    stderr: [
      (data.program_error ?? "").trimEnd(),
      killed && !compileFailed
        ? signal
          ? `(프로그램이 신호 ${signal}로 종료됐어요)`
          : "(프로그램이 강제 종료됐어요. 무한 반복문이나 실행 시간 초과일 수 있어요)"
        : "",
    ]
      .filter(Boolean)
      .join("\n"),
    compileLog,
    // Wandbox는 실행 시간만 따로 주지 않으므로 표시하지 않습니다.
    execTimeMs: null,
    error: null,
  };
}
