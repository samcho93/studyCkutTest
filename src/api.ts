// 정적 호스팅용 API. 공간 버전의 서버 액션(runCode/submitCode/getProgress/
// saveDraft)과 같은 시그니처·응답 모양을 유지하되, 내부 구현만 바꿨습니다.
//
// - runCode: 브라우저에서 외부 컴파일 서비스 Wandbox를 직접 호출합니다
//   (src/compile.ts). 실행 버튼을 누르면 작성한 코드와 입력값이 Wandbox로
//   전송됩니다.
// - submitCode: 숨은 테스트 입력으로 Wandbox에서 실행한 뒤, 출력에 공간
//   버전과 동일한 정규화(줄 끝 공백·말미 개행 무시)를 적용해 SHA-256
//   해시를 기대 출력 해시(src/tests-hash.ts)와 대조합니다. 기대 출력
//   평문과 모범 답안은 이 저장소에 없습니다. 통과 개수와 첫 실패 테스트
//   번호만 돌려줍니다.
// - getProgress/saveDraft: 공간 버전의 뷰어별 서버 저장 대신 이 브라우저의
//   localStorage에 저장합니다.

import { runCode as wandboxRun } from "./compile";
import { TEST_HASHES } from "./tests-hash";

export interface RunResult {
  ok: boolean;
  didExecute: boolean;
  timedOut: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  compileLog: string;
  execTimeMs: number | null;
  error: string | null;
}

export interface SubmitResult {
  passedCount: number;
  totalCount: number;
  firstFailed: number | null;
  allPassed: boolean;
  compileLog: string;
  error: string | null;
}

export interface ProgressRow {
  problemId: string;
  draftCode: string;
  passed: boolean;
  attempts: number;
  bestPassed: number;
}

export interface ProgressResult {
  persisted: boolean;
  progress: ProgressRow[];
}

const STORAGE_KEY = "studyCkutTest-progress-v1";

function loadStore(): Record<string, ProgressRow> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProgressRow>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return null;
  }
}

function saveStore(store: Record<string, ProgressRow>): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

/** 줄 끝 공백과 말미 개행만 무시하는 출력 정규화 (공간 버전과 동일). */
export function normalize(s: string): string {
  return s
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

export async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const api = {
  async runCode(args: { code: string; stdin: string }): Promise<RunResult> {
    const r = await wandboxRun(args.code, args.stdin);
    return {
      ok: r.ok,
      didExecute: r.didExecute,
      timedOut: r.error !== null && r.error.includes("너무 오래"),
      exitCode: r.exitCode,
      stdout: r.stdout,
      stderr: r.stderr,
      compileLog: r.compileLog,
      execTimeMs: r.execTimeMs,
      error: r.error,
    };
  },

  async submitCode(args: { problemId: string; code: string }): Promise<SubmitResult> {
    const tests = TEST_HASHES[args.problemId];
    if (!tests) {
      return {
        passedCount: 0, totalCount: 0, firstFailed: null, allPassed: false,
        compileLog: "", error: "알 수 없는 문제 번호예요.",
      };
    }
    if (!crypto?.subtle) {
      return {
        passedCount: 0, totalCount: tests.length, firstFailed: null,
        allPassed: false, compileLog: "",
        error: "이 환경에서는 채점 해시를 계산할 수 없어요. https 주소나 localhost에서 열어 주세요.",
      };
    }
    let passedCount = 0;
    let firstFailed: number | null = null;
    let compileLog = "";
    let error: string | null = null;

    // 순차 실행 + 첫 실패에서 중단 (공간 버전과 동일).
    for (let i = 0; i < tests.length; i++) {
      const test = tests[i]!;
      const stdin = test.input === "" ? "" : test.input + "\n";
      const r = await wandboxRun(args.code, stdin);
      if (r.error !== null) {
        if (r.error.includes("너무 오래")) {
          firstFailed = i + 1;
          error = "실행 시간이 너무 오래 걸려 중단됐어요. 무한 반복문이 없는지 확인해 보세요.";
        } else {
          error = "컴파일 서비스(Wandbox)에 연결하지 못해 채점을 마치지 못했어요. 잠시 후 다시 제출해 주세요.";
          firstFailed = null;
        }
        break;
      }
      if (!r.didExecute) {
        compileLog = r.compileLog;
        firstFailed = i + 1;
        break;
      }
      const hash = await sha256Hex(normalize(r.stdout));
      if (r.exitCode !== 0 || hash !== test.hash) {
        firstFailed = i + 1;
        break;
      }
      passedCount++;
    }

    const allPassed = error === null && passedCount === tests.length;
    // 채점이 실제로 수행된 경우에만 기록한다 (공간 버전과 동일).
    if (error === null || passedCount > 0 || firstFailed !== null) {
      const store = loadStore();
      if (store) {
        const prev = store[args.problemId];
        store[args.problemId] = {
          problemId: args.problemId,
          draftCode: args.code,
          passed: allPassed || (prev?.passed ?? false),
          attempts: (prev?.attempts ?? 0) + 1,
          bestPassed: Math.max(prev?.bestPassed ?? 0, passedCount),
        };
        saveStore(store);
      }
    }

    return {
      passedCount,
      totalCount: tests.length,
      firstFailed,
      allPassed,
      compileLog,
      error,
    };
  },

  async getProgress(_args: Record<string, never>): Promise<ProgressResult> {
    const store = loadStore();
    if (!store) return { persisted: false, progress: [] };
    return { persisted: true, progress: Object.values(store) };
  },

  async saveDraft(args: {
    problemId: string;
    code: string;
  }): Promise<{ ok: true; persisted: boolean }> {
    const store = loadStore();
    if (!store) return { ok: true, persisted: false };
    const prev = store[args.problemId];
    store[args.problemId] = {
      problemId: args.problemId,
      draftCode: args.code,
      passed: prev?.passed ?? false,
      attempts: prev?.attempts ?? 0,
      bestPassed: prev?.bestPassed ?? 0,
    };
    return { ok: true, persisted: saveStore(store) };
  },
};
