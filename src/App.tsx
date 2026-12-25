import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  api,
  type LastRun,
  type ProgressResult,
  type RunResult,
  type Submission,
  type SubmitResult,
} from "./api";
import {
  onCompilerStatus,
  preloadCompiler,
  retryCompiler,
  type CompilerStatus,
} from "./compile";
import { ALL_PROBLEMS, LEVELS, starterCode, type Level, type Problem } from "./problems";
import { CodeEditor } from "./editor";
import { ciciCheer, ciciPoint, ciciThink, ciciWave } from "./assets-data";

const LEVEL_COLOR: Record<Level, string> = {
  basic: "var(--accent)",
  inter: "var(--sky)",
  adv: "var(--coral)",
};

// 보고서용 제출 기록·작성 코드·이름·학번·점수는 이 브라우저의
// localStorage에만 저장한다 (공간 버전과 같은 키). 진행 기록
// (studyCkutTest-progress-v1)과는 별도 키라 기존 기록과 충돌하지 않는다.
const LOCAL_SUBS_KEY = "c-problem-report-submissions";
const LOCAL_DRAFTS_KEY = "c-problem-drafts";
const LOCAL_NAME_KEY = "c-problem-report-name";
const LOCAL_ID_KEY = "c-problem-report-student-id";
const LOCAL_SCORE_KEY = "c-problem-report-score";
// 보고서에 포함하지 않을 문제 ID 목록. 기본값은 전체 선택(빈 목록)이라
// 새로 제출한 문제는 자동으로 보고서에 포함된다.
const LOCAL_EXCLUDED_KEY = "c-problem-report-excluded";

function loadLocalExcluded(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_EXCLUDED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === "string");
  } catch {
    return [];
  }
}

function saveLocalExcluded(ids: string[]) {
  try {
    localStorage.setItem(LOCAL_EXCLUDED_KEY, JSON.stringify(ids));
  } catch {
    // 저장할 수 없는 환경에서는 화면 값만 사용한다.
  }
}

function loadLocalSubmissions(): Record<string, Submission> {
  try {
    const raw = localStorage.getItem(LOCAL_SUBS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, Submission> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        v && typeof v === "object" &&
        typeof (v as Submission).problemId === "string" &&
        typeof (v as Submission).code === "string" &&
        typeof (v as Submission).submittedAt === "number" &&
        Array.isArray((v as Submission).testOutputs)
      ) {
        out[k] = v as Submission;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function loadLocalDrafts(): Record<string, string> {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string") out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function loadLocalText(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function saveLocalText(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 저장할 수 없는 환경에서는 화면 값만 사용한다.
  }
}

export function App() {
  // 정적 실행본: 진행 기록은 localStorage에서 읽는다 (src/api.ts).
  const [progressData, setProgressData] = useState<ProgressResult | null>(null);
  const refreshProgress = useCallback(() => {
    api.getProgress({}).then(setProgressData).catch(() => {});
  }, []);
  useEffect(refreshProgress, [refreshProgress]);
  const progress = useMemo(() => {
    const map = new Map<string, { draftCode: string; passed: boolean; attempts: number; bestPassed: number }>();
    for (const r of progressData?.progress ?? []) map.set(r.problemId, r);
    return map;
  }, [progressData]);

  const [level, setLevel] = useState<Level>("basic");
  const [topic, setTopic] = useState<string>("전체");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("B01");
  const [mobileView, setMobileView] = useState<"problem" | "code">("problem");
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [stdin, setStdin] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [hintsOpen, setHintsOpen] = useState<Record<string, number>>({});
  const [runResult, setRunResult] = useState<{
    id: string;
    code: string;
    stdin: string;
    r: RunResult;
  } | null>(null);
  const [submitResult, setSubmitResult] = useState<{ id: string; r: SubmitResult } | null>(null);
  const [view, setView] = useState<"main" | "report">("main");
  const [localSubs, setLocalSubs] = useState<Record<string, Submission>>(loadLocalSubmissions);
  const [localDrafts] = useState<Record<string, string>>(loadLocalDrafts);
  const [studentName, setStudentName] = useState(() => loadLocalText(LOCAL_NAME_KEY));
  const [studentId, setStudentId] = useState(() => loadLocalText(LOCAL_ID_KEY));
  const [studentScore, setStudentScore] = useState(() => loadLocalText(LOCAL_SCORE_KEY));
  const [reportError, setReportError] = useState("");
  const [excludedIds, setExcludedIds] = useState<string[]>(loadLocalExcluded);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [saveNoticeOpen, setSaveNoticeOpen] = useState(false);
  const [compilerStatus, setCompilerStatus] = useState<CompilerStatus>({
    state: "loading",
    percent: null,
  });
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 내장 컴파일러를 백그라운드로 미리 불러온다.
  useEffect(() => {
    preloadCompiler();
    return onCompilerStatus(setCompilerStatus);
  }, []);

  const selected: Problem & { level: Level } =
    ALL_PROBLEMS.find((p) => p.id === selectedId) ?? ALL_PROBLEMS[0]!;
  const code =
    codes[selected.id] ??
    localDrafts[selected.id] ??
    progress.get(selected.id)?.draftCode ??
    starterCode(selected);
  const selectedProgress = progress.get(selected.id);

  // 보고서용 제출 기록: 문제 순서로 정렬한다.
  const submissions = useMemo(
    () =>
      ALL_PROBLEMS.flatMap((p) => {
        const submission = localSubs[p.id];
        return submission ? [{ problem: p, submission }] : [];
      }),
    [localSubs],
  );

  // 보고서에 포함할 문제만 골라낸다 (기본 전체 선택).
  const selectedSubmissions = useMemo(
    () => submissions.filter((s) => !excludedIds.includes(s.problem.id)),
    [submissions, excludedIds],
  );

  const setProblemIncluded = (problemId: string, included: boolean) => {
    setExcludedIds((prev) => {
      const next = included
        ? prev.filter((id) => id !== problemId)
        : prev.includes(problemId)
          ? prev
          : [...prev, problemId];
      saveLocalExcluded(next);
      return next;
    });
  };

  const selectAllProblems = () => {
    setExcludedIds([]);
    saveLocalExcluded([]);
  };

  const deselectAllProblems = () => {
    const next = submissions.map((s) => s.problem.id);
    setExcludedIds(next);
    saveLocalExcluded(next);
  };

  // 보고서 초기화: 제출 기록만 지운다. 작성 중인 코드·해결 표시·
  // 이름·학번·점수는 그대로 남고, 다시 제출하면 새 보고서가 쌓인다.
  const resetReport = () => {
    setLocalSubs({});
    setExcludedIds([]);
    setResetConfirmOpen(false);
    setReportError("");
    try {
      localStorage.removeItem(LOCAL_SUBS_KEY);
      localStorage.removeItem(LOCAL_EXCLUDED_KEY);
    } catch {
      // 브라우저 저장이 막힌 환경에서는 화면 기록만 비운다.
    }
  };

  const levelProblems = LEVELS.find((l) => l.key === level)?.problems ?? [];
  const topics = useMemo(
    () => ["전체", ...Array.from(new Set(levelProblems.flatMap((p) => p.tags)))],
    [levelProblems],
  );
  const filtered = levelProblems.filter((p) => {
    if (topic !== "전체" && !p.tags.includes(topic)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.id.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.tags.some((t) => t.includes(q))
    );
  });

  const saveDraft = {
    mutate: (args: { problemId: string; code: string }) => {
      api
        .saveDraft(args)
        .then((r) => setSaveState(r.persisted ? "saved" : "idle"))
        .catch(() => setSaveState("idle"));
    },
  };

  const onCodeChange = (v: string) => {
    setCodes((prev) => ({ ...prev, [selected.id]: v }));
    try {
      const drafts = loadLocalDrafts();
      drafts[selected.id] = v;
      localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
      // 브라우저 저장이 막힌 환경에서는 진행 기록 저장만 사용한다.
    }
    setSaveState("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const id = selected.id;
    saveTimer.current = setTimeout(() => saveDraft.mutate({ problemId: id, code: v }), 800);
  };

  const [runPending, setRunPending] = useState(false);
  const [submitPending, setSubmitPending] = useState(false);
  const [actionError, setActionError] = useState(false);
  const run = {
    isPending: runPending,
    isError: actionError,
    mutate: () => {
      setRunPending(true);
      setActionError(false);
      api
        .runCode({ code, stdin })
        .then((r) => setRunResult({ id: selected.id, code, stdin, r }))
        .catch(() => setActionError(true))
        .finally(() => setRunPending(false));
    },
  };
  const submit = {
    isPending: submitPending,
    isError: actionError,
    mutate: (lastRun: LastRun | null) => {
      const problemId = selected.id;
      const submittedCode = code;
      setSubmitPending(true);
      setActionError(false);
      api
        .submitCode({ problemId, code: submittedCode, lastRun })
        .then((r) => {
          setSubmitResult({ id: problemId, r });
          // 채점이 실제로 수행된 제출만 보고서 기록으로 남긴다.
          const graded =
            r.totalCount > 0 &&
            !(r.error && r.firstFailed === null && r.passedCount === 0 && r.testOutputs.length === 0);
          if (graded) {
            const record: Submission = {
              problemId,
              code: submittedCode,
              passedCount: r.passedCount,
              totalCount: r.totalCount,
              firstFailed: r.firstFailed,
              allPassed: r.allPassed,
              submittedAt: r.submittedAt,
              compileLog: r.compileLog,
              testOutputs: r.testOutputs,
              lastRun,
            };
            setLocalSubs((prev) => {
              const next = { ...prev, [problemId]: record };
              try {
                localStorage.setItem(LOCAL_SUBS_KEY, JSON.stringify(next));
              } catch {
                // 브라우저 저장이 막힌 환경에서는 화면 기록만 사용한다.
              }
              return next;
            });
            // 새로 제출한 문제는 보고서에 자동으로 포함한다.
            setProblemIncluded(problemId, true);
          }
          refreshProgress();
        })
        .catch(() => setActionError(true))
        .finally(() => setSubmitPending(false));
    },
  };

  const selectProblem = (p: Problem & { level: Level }) => {
    setSelectedId(p.id);
    setLevel(p.level);
    setStdin(p.examples[0]?.input ?? "");
  };

  useEffect(() => {
    setStdin(selected.examples[0]?.input ?? "");
    // 문제 선택 시 예제 입력을 기본값으로 채운다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const solvedCount = (lv: Level) =>
    (LEVELS.find((l) => l.key === lv)?.problems ?? []).filter((p) => progress.get(p.id)?.passed).length;

  const hintCount = hintsOpen[selected.id] ?? 0;
  const busy = run.isPending || submit.isPending;

  if (view === "report") {
    const passedSubmissions = selectedSubmissions.filter((s) => s.submission.allPassed).length;
    return (
      <div className="report-page min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <main className="report-main mx-auto max-w-[900px] px-3 pb-10 pt-3 sm:px-5">
          <section className="no-print rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">보고서 출력</h1>
              <span className="text-sm text-[var(--dim)]">
                제출 {submissions.length}문제 · 선택 {selectedSubmissions.length}문제 · 통과{" "}
                {passedSubmissions}문제
              </span>
              <button
                type="button"
                aria-label="보고서 초기화"
                disabled={submissions.length === 0}
                onClick={() => setResetConfirmOpen(true)}
                className="ml-auto rounded-full bg-[var(--surface-alt)] px-4 py-1.5 text-sm font-semibold text-[var(--coral)] disabled:opacity-50"
              >
                보고서 초기화
              </button>
              <button
                type="button"
                aria-label="문제로 돌아가기"
                onClick={() => setView("main")}
                className="rounded-full bg-[var(--surface-alt)] px-4 py-1.5 text-sm font-semibold text-[var(--dim)]"
              >
                ← 문제로 돌아가기
              </button>
            </div>

            {resetConfirmOpen && (
              <div
                className="mt-4 rounded-xl border border-[var(--coral)] bg-[var(--surface-alt)] p-3"
                role="alertdialog"
                aria-label="보고서 초기화 확인"
              >
                <p className="text-sm font-semibold">
                  제출 기록을 모두 지울까요? 보고서가 비워지고, 다시 제출 채점하면 새 보고서가
                  쌓입니다. 작성 중인 코드·해결 표시·이름·학번·점수는 그대로 남습니다.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    aria-label="보고서 초기화하기"
                    onClick={resetReport}
                    className="rounded-full bg-[var(--coral)] px-4 py-1.5 text-sm font-bold text-white"
                  >
                    초기화하기
                  </button>
                  <button
                    type="button"
                    aria-label="보고서 초기화 취소"
                    onClick={() => setResetConfirmOpen(false)}
                    className="rounded-full bg-[var(--surface)] px-4 py-1.5 text-sm font-semibold text-[var(--dim)]"
                  >
                    취소
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="report-name" className="text-sm font-bold">
                  이름
                </label>
                <input
                  id="report-name"
                  aria-label="이름"
                  value={studentName}
                  maxLength={30}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    saveLocalText(LOCAL_NAME_KEY, e.target.value);
                  }}
                  placeholder="이름을 입력하세요"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label htmlFor="report-student-id" className="text-sm font-bold">
                  학번
                </label>
                <input
                  id="report-student-id"
                  aria-label="학번"
                  value={studentId}
                  maxLength={30}
                  onChange={(e) => {
                    setStudentId(e.target.value);
                    saveLocalText(LOCAL_ID_KEY, e.target.value);
                  }}
                  placeholder="학번을 입력하세요"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label htmlFor="report-score" className="text-sm font-bold">
                  점수 (선택)
                </label>
                <input
                  id="report-score"
                  aria-label="점수 (선택)"
                  value={studentScore}
                  maxLength={30}
                  onChange={(e) => {
                    setStudentScore(e.target.value);
                    saveLocalText(LOCAL_SCORE_KEY, e.target.value);
                  }}
                  placeholder="점수를 입력하세요"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold">제출한 문제</h2>
              <span className="text-xs text-[var(--dim)]">
                보고서에 포함할 문제를 골라 주세요 ({selectedSubmissions.length}/
                {submissions.length} 선택)
              </span>
              <button
                type="button"
                aria-label="제출한 문제 전체 선택"
                disabled={submissions.length === 0}
                onClick={selectAllProblems}
                className="ml-auto rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-semibold text-[var(--dim)] disabled:opacity-50"
              >
                전체 선택
              </button>
              <button
                type="button"
                aria-label="제출한 문제 전체 해제"
                disabled={submissions.length === 0}
                onClick={deselectAllProblems}
                className="rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-semibold text-[var(--dim)] disabled:opacity-50"
              >
                전체 해제
              </button>
            </div>
            <ul className="mt-1 divide-y divide-[var(--border)]" aria-label="제출한 문제 목록">
              {submissions.map(({ problem, submission }) => (
                <li key={problem.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                  <input
                    type="checkbox"
                    aria-label={`${problem.id} ${problem.title} 보고서에 포함`}
                    checked={!excludedIds.includes(problem.id)}
                    onChange={(e) => setProblemIncluded(problem.id, e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-bold text-white"
                    style={{ background: LEVEL_COLOR[problem.level] }}
                  >
                    {LEVELS.find((l) => l.key === problem.level)?.label}
                  </span>
                  <span className="font-semibold">
                    {problem.id} · {problem.title}
                  </span>
                  <span className="ml-auto text-[var(--dim)]">
                    테스트 {submission.passedCount}/{submission.totalCount} 통과
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-bold text-white"
                    style={{
                      background: submission.allPassed ? "var(--accent)" : "var(--coral)",
                    }}
                  >
                    {submission.allPassed ? "통과" : "미통과"}
                  </span>
                </li>
              ))}
              {submissions.length === 0 && (
                <li className="py-4 text-sm text-[var(--dim)]">
                  아직 제출한 문제가 없어요. 문제를 풀고 '제출 채점'을 먼저 실행해 주세요.
                </li>
              )}
            </ul>

            {submissions.length > 0 && selectedSubmissions.length === 0 && (
              <p className="mt-3 text-sm font-semibold text-[var(--coral)]" role="alert">
                보고서에 포함할 문제를 한 개 이상 선택해 주세요.
              </p>
            )}
            {reportError && (
              <p className="mt-3 text-sm font-semibold text-[var(--coral)]" role="alert">
                {reportError}
              </p>
            )}
            <button
              type="button"
              aria-label="PDF로 저장하기"
              disabled={selectedSubmissions.length === 0}
              onClick={() => {
                if (selectedSubmissions.length === 0) {
                  setReportError("보고서에 포함할 문제를 한 개 이상 선택해 주세요.");
                  return;
                }
                if (!studentName.trim() || !studentId.trim()) {
                  setReportError("이름과 학번을 입력해 주세요.");
                  return;
                }
                setReportError("");
                setSaveNoticeOpen(true);
              }}
              className="mt-4 w-full rounded-xl bg-[var(--coral)] py-3 font-bold text-white disabled:opacity-50"
            >
              PDF로 저장하기
            </button>
            <p className="mt-2 text-center text-xs text-[var(--dim)]">
              인쇄 대화상자가 열리면 대상(프린터)에서 'PDF로 저장'을 선택하세요.
            </p>
          </section>

          {saveNoticeOpen && (
            <div
              className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
              role="presentation"
              onClick={() => setSaveNoticeOpen(false)}
            >
              <div
                role="alertdialog"
                aria-modal="true"
                aria-label="PDF 저장 안내"
                className="w-full max-w-md rounded-2xl bg-[var(--surface)] p-5 shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-lg font-bold">PDF 저장 안내</h2>
                <p className="mt-3 text-sm leading-relaxed">
                  인쇄 대상에서 반드시 "PDF로 저장"을 선택해 주세요. 한컴 PDF 등 다른
                  프린터로 저장하면 글자가 그림으로 변환돼 채점 프로그램이 이름·학번을 읽을 수
                  없습니다.
                </p>
                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    aria-label="확인하고 저장하기"
                    autoFocus
                    onClick={() => {
                      setSaveNoticeOpen(false);
                      // 팝업이 화면에서 사라진 뒤 인쇄 대화상자를 연다.
                      requestAnimationFrame(() => window.print());
                    }}
                    className="flex-1 rounded-xl bg-[var(--coral)] py-2.5 font-bold text-white"
                  >
                    확인하고 저장하기
                  </button>
                  <button
                    type="button"
                    aria-label="PDF 저장 취소"
                    onClick={() => setSaveNoticeOpen(false)}
                    className="flex-1 rounded-xl bg-[var(--surface-alt)] py-2.5 font-semibold text-[var(--dim)]"
                  >
                    취소
                  </button>
                </div>
              </div>
            </div>
          )}

          <p className="no-print mb-2 mt-5 text-sm font-bold text-[var(--dim)]">인쇄 미리보기 (A4 페이지별)</p>
          <ReportDocument
            name={studentName}
            studentId={studentId}
            score={studentScore}
            items={selectedSubmissions}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <main className="mx-auto max-w-[1400px] px-3 pb-10 pt-3 sm:px-5">
        {/* 단계 탭 + 진행률 */}
        <div className="flex flex-wrap items-center gap-2">
          {LEVELS.map((l) => {
            const solved = solvedCount(l.key);
            const active = level === l.key;
            return (
              <button
                key={l.key}
                type="button"
                aria-label={`${l.label} 단계 문제 보기`}
                aria-pressed={active}
                onClick={() => {
                  setLevel(l.key);
                  setTopic("전체");
                }}
                className="rounded-2xl border px-4 py-2 text-left transition-colors"
                style={{
                  borderColor: active ? LEVEL_COLOR[l.key] : "var(--border)",
                  background: active ? "var(--surface)" : "transparent",
                  boxShadow: active ? "0 2px 10px rgba(38,50,56,0.08)" : "none",
                }}
              >
                <span className="text-base font-bold" style={{ color: LEVEL_COLOR[l.key] }}>
                  {l.label}
                </span>
                <span className="ml-2 text-sm text-[var(--dim)]">
                  {solved}/{l.problems.length} 해결
                </span>
                <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${(solved / l.problems.length) * 100}%`,
                      background: LEVEL_COLOR[l.key],
                    }}
                  />
                </span>
              </button>
            );
          })}
          {submissions.length > 0 && (
            <button
              type="button"
              aria-label={`보고서 출력, 제출한 문제 ${submissions.length}개`}
              onClick={() => setView("report")}
              className="ml-auto rounded-2xl bg-[var(--coral)] px-4 py-2.5 font-bold text-white"
            >
              보고서 출력 ({submissions.length}문제)
            </button>
          )}
          <div className={`${submissions.length > 0 ? "" : "ml-auto "}hidden items-center gap-2 sm:flex`}>
            <img src={ciciWave} alt="안내 고양이 씨씨" className="h-11 w-11 object-contain" />
            <p className="max-w-[220px] text-sm leading-snug text-[var(--dim)]">
              문제를 골라 코드를 쓰고, 실행해 보고, 제출하면 채점해 줄게!
            </p>
          </div>
        </div>

        {/* 모바일 보기 전환 */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-alt)] p-1 lg:hidden" role="tablist" aria-label="보기 전환">
          {(["problem", "code"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={mobileView === v}
              onClick={() => setMobileView(v)}
              className="rounded-lg py-1.5 text-sm font-semibold"
              style={{
                background: mobileView === v ? "var(--surface)" : "transparent",
                color: mobileView === v ? "var(--accent)" : "var(--dim)",
              }}
            >
              {v === "problem" ? "문제" : "코드 작성"}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[400px_minmax(0,1fr)]">
          {/* 왼쪽: 목록 + 설명 */}
          <section className={`${mobileView === "code" ? "hidden" : ""} lg:block`}>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <input
                aria-label="문제 검색"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="번호, 제목, 주제로 검색"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-label={`주제 ${t} 필터`}
                    aria-pressed={topic === t}
                    onClick={() => setTopic(t)}
                    className="rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      background: topic === t ? LEVEL_COLOR[level] : "var(--surface-alt)",
                      color: topic === t ? "#fff" : "var(--dim)",
                      minHeight: "1.75rem",
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <ul className="mt-2 max-h-72 divide-y divide-[var(--border)] overflow-y-auto pr-1" aria-label="문제 목록">
                {filtered.map((p) => {
                  const pr = progress.get(p.id);
                  const active = p.id === selectedId;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        aria-label={`${p.id} ${p.title}${pr?.passed ? " 해결 완료" : ""}`}
                        onClick={() => selectProblem({ ...p, level })}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left"
                        style={{ background: active ? "var(--surface-alt)" : "transparent" }}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                          style={{
                            background: pr?.passed ? "var(--accent)" : "var(--surface-alt)",
                            color: pr?.passed ? "#fff" : "var(--dim)",
                          }}
                          aria-hidden="true"
                        >
                          {pr?.passed ? "✓" : p.id.slice(1)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            {p.id} · {p.title}
                          </span>
                          <span className="block text-xs text-[var(--dim)]">{p.tags.join(" · ")}</span>
                        </span>
                        {pr && !pr.passed && pr.attempts > 0 && (
                          <span className="shrink-0 text-xs text-[var(--mustard)]">도전 중</span>
                        )}
                      </button>
                    </li>
                  );
                })}
                {filtered.length === 0 && (
                  <li className="py-6 text-center text-sm text-[var(--dim)]">
                    조건에 맞는 문제가 없어요.
                  </li>
                )}
              </ul>
            </div>

            {/* 문제 설명 */}
            <article className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <h1 className="text-xl font-bold">
                  {selected.id} · {selected.title}
                </h1>
                {selectedProgress?.passed && (
                  <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-white">
                    해결 완료
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[var(--dim)]">
                {LEVELS.find((l) => l.key === selected.level)?.label} · {selected.tags.join(" · ")}
                {selectedProgress && selectedProgress.attempts > 0
                  ? ` · 제출 ${selectedProgress.attempts}회`
                  : ""}
              </p>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{selected.desc}</p>

              <SpecBlock title="입력" body={selected.input} />
              <SpecBlock title="출력" body={selected.output} />
              <SpecBlock title="제한 조건" body={selected.constraints} />

              {selected.examples.map((ex, i) => (
                <div key={i} className="mt-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold">예제 {selected.examples.length > 1 ? i + 1 : ""}</h2>
                    <button
                      type="button"
                      aria-label={`예제 ${i + 1} 입력을 실행 입력란에 넣기`}
                      onClick={() => {
                        setStdin(ex.input);
                        setMobileView("code");
                      }}
                      className="rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-semibold text-[var(--accent)]"
                      style={{ minHeight: "1.75rem" }}
                    >
                      입력에 넣기
                    </button>
                  </div>
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-[var(--dim)]">입력</p>
                      <pre className="mt-0.5 overflow-x-auto rounded-lg bg-[var(--surface-alt)] p-2 font-mono text-[13px] leading-5">
                        {ex.input === "" ? "(입력 없음)" : ex.input}
                      </pre>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[var(--dim)]">출력</p>
                      <pre className="mt-0.5 overflow-x-auto rounded-lg bg-[var(--surface-alt)] p-2 font-mono text-[13px] leading-5">
                        {ex.output}
                      </pre>
                    </div>
                  </div>
                </div>
              ))}

              {/* 힌트 */}
              <div className="mt-5 rounded-xl bg-[var(--surface-alt)] p-3">
                <div className="flex items-center gap-2">
                  <img src={ciciThink} alt="" className="h-9 w-9 object-contain" />
                  <h2 className="text-sm font-bold">씨씨의 힌트</h2>
                  <span className="text-xs text-[var(--dim)]">{hintCount}/3 단계 열림</span>
                </div>
                {selected.hints.slice(0, hintCount).map((h, i) => (
                  <p key={i} className="mt-2 text-sm leading-relaxed">
                    <span className="mr-1 rounded bg-[var(--mustard)] px-1.5 py-0.5 text-xs font-bold text-white">
                      {["개념", "접근", "구현"][i]}
                    </span>
                    {h}
                  </p>
                ))}
                {hintCount < 3 ? (
                  <button
                    type="button"
                    aria-label={`힌트 ${hintCount + 1}단계 열기`}
                    onClick={() =>
                      setHintsOpen((prev) => ({ ...prev, [selected.id]: hintCount + 1 }))
                    }
                    className="mt-3 rounded-full bg-[var(--mustard)] px-4 py-1.5 text-sm font-bold text-white"
                  >
                    {hintCount === 0 ? "힌트 보기" : "다음 힌트 보기"}
                  </button>
                ) : (
                  <p className="mt-2 text-xs text-[var(--dim)]">
                    힌트는 여기까지야. 이제 직접 코드로 옮겨 보자!
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileView("code")}
                className="mt-4 w-full rounded-xl bg-[var(--accent)] py-2.5 font-bold text-[var(--on-accent)] lg:hidden"
              >
                코드 작성하러 가기
              </button>
            </article>
          </section>

          {/* 오른쪽: 에디터 + 실행 */}
          <section className={`${mobileView === "problem" ? "hidden" : ""} lg:block`}>
            <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 lg:sticky lg:top-3">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold">main.c</span>
                <span className="rounded bg-[var(--surface-alt)] px-1.5 py-0.5 text-xs text-[var(--dim)]">
                  Clang · C17 · 브라우저 내장
                </span>
                <span className="text-xs text-[var(--dim)]" role="status">
                  {compilerStatus.state === "ready"
                    ? "컴파일러 준비 완료"
                    : compilerStatus.state === "error"
                      ? "컴파일러 로드 실패"
                      : compilerStatus.percent !== null
                        ? `컴파일러 준비 중 ${compilerStatus.percent}%`
                        : "컴파일러 준비 중…"}
                </span>
                {compilerStatus.state === "error" && (
                  <button
                    type="button"
                    aria-label="컴파일러 다시 불러오기"
                    onClick={() => retryCompiler()}
                    className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dim)]"
                  >
                    다시 시도
                  </button>
                )}
                <span className="text-xs text-[var(--dim)]" role="status">
                  {progressData && !progressData.persisted
                    ? "이 환경에서는 기록이 저장되지 않아요"
                    : saveState === "saving"
                      ? "자동 저장 중…"
                      : saveState === "saved"
                        ? "자동 저장됨"
                        : ""}
                </span>
                <button
                  type="button"
                  aria-label="시작 코드로 초기화"
                  onClick={() => onCodeChange(starterCode(selected))}
                  className="ml-auto rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-semibold text-[var(--dim)]"
                  style={{ minHeight: "1.75rem" }}
                >
                  처음 코드로
                </button>
              </div>

              <div className="flex h-[380px] flex-col lg:h-[460px]">
                <CodeEditor value={code} onChange={onCodeChange} label={`${selected.id} 코드 에디터`} />
              </div>

              <label htmlFor="stdin" className="mt-3 text-sm font-bold">
                표준 입력
              </label>
              <textarea
                id="stdin"
                aria-label="표준 입력"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={3}
                spellCheck={false}
                placeholder="프로그램이 읽을 입력을 적어 주세요"
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 font-mono text-[13px] leading-5 outline-none focus:border-[var(--accent)]"
              />

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  aria-label="코드 실행"
                  disabled={busy}
                  onClick={() => run.mutate()}
                  className="flex-1 rounded-xl bg-[var(--sky)] py-2.5 font-bold text-white disabled:opacity-50"
                >
                  {run.isPending ? "실행 중…" : "▶ 실행"}
                </button>
                <button
                  type="button"
                  aria-label="제출하고 채점받기"
                  disabled={busy}
                  onClick={() =>
                    submit.mutate(
                      // 제출 코드와 같은 코드로 실행한 마지막 실행만 함께 저장한다.
                      runResult &&
                        runResult.id === selected.id &&
                        runResult.code === code &&
                        runResult.r.didExecute
                        ? {
                            stdin: runResult.stdin,
                            stdout: runResult.r.stdout.slice(0, 30000),
                            stderr: runResult.r.stderr.slice(0, 10000),
                            exitCode: runResult.r.exitCode,
                          }
                        : null,
                    )
                  }
                  className="flex-1 rounded-xl bg-[var(--coral)] py-2.5 font-bold text-white disabled:opacity-50"
                >
                  {submit.isPending ? "채점 중…" : "제출 채점"}
                </button>
              </div>
              <p className="mt-2 text-center text-xs text-[var(--dim)]">
                실행·채점은 브라우저 내장 컴파일러로 이뤄져 코드가 외부로 전송되지 않아요.
              </p>
              {submit.isPending && (
                <p className="mt-2 text-center text-xs text-[var(--dim)]">
                  숨은 테스트로 채점하고 있어요. 무한 반복문이 있으면 5초 후 중단돼요.
                </p>
              )}

              {submitResult && submitResult.id === selected.id && (
                <SubmitBanner r={submitResult.r} />
              )}
              {runResult && runResult.id === selected.id && <RunPanel r={runResult.r} />}
              {(run.isError || submit.isError) && (
                <p className="mt-3 rounded-xl bg-[var(--surface-alt)] p-3 text-sm text-[var(--coral)]" role="alert">
                  내장 컴파일러를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function SpecBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-4">
      <h2 className="text-sm font-bold">{title}</h2>
      <p className="mt-0.5 whitespace-pre-line text-sm leading-relaxed text-[var(--text)]">{body}</p>
    </div>
  );
}

function SubmitBanner({ r }: { r: SubmitResult }) {
  if (r.error && r.passedCount === 0 && r.firstFailed === null) {
    return (
      <div className="mt-3 rounded-xl bg-[var(--surface-alt)] p-3 text-sm" role="alert">
        {r.error}
      </div>
    );
  }
  return (
    <div
      className="mt-3 flex items-start gap-3 rounded-xl p-3"
      style={{ background: r.allPassed ? "var(--accent)" : "var(--surface-alt)" }}
      role="status"
    >
      <img
        src={r.allPassed ? ciciCheer : ciciPoint}
        alt=""
        className="h-12 w-12 shrink-0 object-contain"
      />
      <div className={r.allPassed ? "text-white" : ""}>
        <p className="font-bold">
          {r.allPassed
            ? `정답! 테스트 ${r.passedCount}/${r.totalCount} 모두 통과했어!`
            : `테스트 ${r.passedCount}/${r.totalCount} 통과`}
        </p>
        {!r.allPassed && r.firstFailed !== null && (
          <p className="mt-0.5 text-sm">
            {r.compileLog
              ? "컴파일 오류가 있어요. 아래 실행 결과에서 오류 내용을 확인해 보세요."
              : `${r.firstFailed}번 테스트에서 막혔어. 경계 조건(가장 작은 입력, 가장 큰 입력)을 점검해 보자.`}
          </p>
        )}
        {r.error && <p className="mt-0.5 text-sm">{r.error}</p>}
        {r.compileLog && (
          <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-[var(--code-bg)] p-2 font-mono text-xs leading-5 text-[#ffb59e]">
            {r.compileLog}
          </pre>
        )}
      </div>
    </div>
  );
}

function RunPanel({ r }: { r: RunResult }) {
  return (
    <div className="mt-3 rounded-xl bg-[var(--code-bg)] p-3 text-[var(--code-text)]">
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#9fb8c1]">
        <span>{r.didExecute ? "실행 완료" : "컴파일 실패"}</span>
        {r.exitCode !== null && <span>종료 코드 {r.exitCode}</span>}
        {r.execTimeMs !== null && <span>실행 시간 {Math.round(r.execTimeMs)}ms</span>}
      </div>
      {r.error && <p className="mt-2 text-sm text-[#ffd479]">{r.error}</p>}
      {r.compileLog && (
        <>
          <p className="mt-2 text-xs font-bold text-[#ffb59e]">컴파일 메시지</p>
          <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs leading-5 text-[#ffb59e]">
            {r.compileLog}
          </pre>
        </>
      )}
      {r.didExecute && (
        <>
          <p className="mt-2 text-xs font-bold text-[#9fb8c1]">출력</p>
          <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap font-mono text-[13px] leading-5">
            {r.stdout === "" ? "(출력 없음)" : r.stdout}
          </pre>
          {r.stderr.trim() !== "" && (
            <>
              <p className="mt-2 text-xs font-bold text-[#ffb59e]">표준 오류</p>
              <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap font-mono text-xs leading-5 text-[#ffb59e]">
                {r.stderr}
              </pre>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ---- 보고서 인쇄 문서 ----
// 화면에서는 미리보기로, 인쇄 시에는 이 문서만 출력된다(theme.css의 @media print).
// '정답 풀이'는 학생 본인이 제출한 코드이며, 모범 답안과 숨은 테스트 기대
// 출력은 포함하지 않는다.

function fmtDateTime(ms: number): string {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

function ReportPre({ text, empty }: { text: string; empty: string }) {
  return (
    <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-[#d8dee2] bg-[#f6f8f9] p-3 font-mono text-[12.5px] leading-5 text-[#1c2428]">
      {text === "" ? empty : text}
    </pre>
  );
}

function ReportHeading({ children }: { children: string }) {
  return <h3 className="mb-1 mt-5 text-[15px] font-bold text-[#0f766e]">{children}</h3>;
}

type ReportBlock = {
  key: string;
  node: React.ReactNode;
  /** 이 블록은 항상 새 시트에서 시작한다 (문제별 구분). */
  forceNewSheet?: boolean;
  /** 다음 블록과 같은 시트에 두려고 한다 (제목이 페이지 끝에 홀로 남지 않게). */
  keepWithNext?: boolean;
};

// A4(210×297mm)에서 인쇄 여백 14mm를 뺀 본문 폭 182mm로 블록 높이를
// 실측해 시트에 배치한다. 시트 본문 높이는 269mm에서 페이지 번호 영역과
// 측정 오차 여유를 뺀 값을 쓴다.
const REPORT_CONTENT_WIDTH_MM = 182;
const REPORT_USABLE_HEIGHT_MM = 257;
const MM_PX = 96 / 25.4;

/** 긴 코드·출력을 시트 경계에서 이어 붙일 수 있게 줄 단위 덩어리로 나눈다. */
function chunkPreText(text: string, maxRows = 30): string[] {
  if (text === "") return [""];
  const chunks: string[] = [];
  let current: string[] = [];
  let rows = 0;
  for (const line of text.split("\n")) {
    // 본문 폭에서 한 줄에 들어가는 대략적인 문자 수로 감김 행 수를 추정한다.
    const lineRows = Math.max(1, Math.ceil(line.length / 88));
    if (current.length > 0 && rows + lineRows > maxRows) {
      chunks.push(current.join("\n"));
      current = [];
      rows = 0;
    }
    current.push(line);
    rows += lineRows;
  }
  if (current.length > 0) chunks.push(current.join("\n"));
  return chunks;
}

function preBlocks(
  keyPrefix: string,
  text: string,
  empty: string,
  continuationLabel?: string,
): ReportBlock[] {
  return chunkPreText(text).map((chunk, i) => ({
    key: `${keyPrefix}-${i}`,
    node: (
      <div className={i > 0 ? "mt-2" : undefined}>
        {i > 0 && continuationLabel && (
          <p className="mb-1 text-xs font-bold text-[#55636a]">{continuationLabel}</p>
        )}
        <ReportPre text={chunk} empty={empty} />
      </div>
    ),
  }));
}

function buildReportBlocks(
  name: string,
  studentId: string,
  score: string,
  items: { problem: Problem & { level: Level }; submission: Submission }[],
): ReportBlock[] {
  const passedCount = items.filter((i) => i.submission.allPassed).length;
  const today = new Intl.DateTimeFormat("ko-KR", { dateStyle: "long" }).format(new Date());
  const cell = "border border-[#c9d4d9] px-2 py-1.5 text-left align-top";
  const blocks: ReportBlock[] = [];

  // 첫 시트: 제목·이름·학번·점수·요약표
  blocks.push({
    key: "cover-head",
    node: (
      <section className="report-cover">
        <h1 className="text-center text-2xl font-bold">C언어 문제 풀이 보고서</h1>
        <table className="mt-8 w-full table-fixed border-collapse text-sm">
          <colgroup>
            <col style={{ width: "16%" }} />
            <col style={{ width: "36%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "32%" }} />
          </colgroup>
          <tbody>
            <tr>
              <th className={`${cell} bg-[#eef4f3]`}>이름</th>
              <td className={cell}>{name.trim() || "(미입력)"}</td>
              <th className={`${cell} bg-[#eef4f3]`}>출력 날짜</th>
              <td className={cell}>{today}</td>
            </tr>
            <tr>
              <th className={`${cell} bg-[#eef4f3]`}>학번</th>
              <td className={cell}>{studentId.trim() || "(미입력)"}</td>
              {/* 점수 영역은 학번/제출·통과 항목 오른쪽에 두 열 너비·두 행
                  높이로 두고, 경계선으로 구분되는 타이틀 칸과 값 칸으로
                  나눈다. 타이틀 칸은 다른 타이틀 칸과 같은 바탕색에 왼쪽·
                  세로 중간 정렬이고, 값 칸은 바탕색 없이 큰 글씨로 표시한다.
                  점수는 선택 입력이라 비워 두면 같은 크기의 빈칸으로 출력해
                  인쇄 후 손으로 적을 수 있게 한다. */}
              <th
                className="border border-[#c9d4d9] bg-[#eef4f3] px-2 py-1.5 text-left align-middle"
                rowSpan={2}
              >
                점수
              </th>
              <td
                className="h-24 border border-[#c9d4d9] bg-transparent px-2 py-1.5 text-center align-middle"
                rowSpan={2}
              >
                <span className="text-4xl font-bold leading-none">
                  {score.trim() || "\u00A0"}
                </span>
              </td>
            </tr>
            <tr>
              <th className={`${cell} bg-[#eef4f3]`}>제출 / 통과</th>
              <td className={cell}>
                {items.length}문제 제출 · {passedCount}문제 통과
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    ),
  });

  const summaryRowChunks: (typeof items)[] = [];
  for (let i = 0; i < items.length; i += 14) summaryRowChunks.push(items.slice(i, i + 14));
  if (summaryRowChunks.length === 0) summaryRowChunks.push([]);
  summaryRowChunks.forEach((rows, chunkIndex) => {
    blocks.push({
      key: `summary-${chunkIndex}`,
      node: (
        <div>
          {chunkIndex === 0 && <h2 className="mb-2 mt-8 text-base font-bold">제출 문제 요약</h2>}
          <table className="w-full table-fixed border-collapse text-sm">
            <colgroup>
              <col style={{ width: "10%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "34%" }} />
              <col style={{ width: "20%" }} />
              <col style={{ width: "24%" }} />
            </colgroup>
            <thead>
              <tr className="bg-[#eef4f3]">
                <th className={cell}>번호</th>
                <th className={cell}>단계</th>
                <th className={cell}>문제</th>
                <th className={cell}>채점 결과</th>
                <th className={cell}>제출 시각</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ problem, submission }, i) => (
                <tr key={problem.id}>
                  <td className={cell}>{chunkIndex * 14 + i + 1}</td>
                  <td className={cell}>{LEVELS.find((l) => l.key === problem.level)?.label}</td>
                  <td className={cell}>
                    {problem.id} · {problem.title}
                  </td>
                  <td className={cell}>
                    테스트 {submission.passedCount}/{submission.totalCount} 통과
                    {submission.allPassed ? " (통과)" : " (미통과)"}
                  </td>
                  <td className={cell}>{fmtDateTime(submission.submittedAt)}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td className={cell} colSpan={5}>
                    제출한 문제가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ),
    });
  });

  // 문제별 섹션: 문제마다 새 시트에서 시작하고, 긴 내용은 다음 시트로 이어진다.
  for (const { problem, submission } of items) {
    blocks.push({
      key: `${problem.id}-head`,
      forceNewSheet: true,
      keepWithNext: true,
      node: (
        <section className="report-problem">
          <p className="text-xs font-bold text-[#0f766e]">
            {LEVELS.find((l) => l.key === problem.level)?.label} · {problem.tags.join(" · ")}
          </p>
          <h2 className="mt-1 text-xl font-bold">
            {problem.id} · {problem.title}
          </h2>
          <p className="mt-1 text-sm text-[#55636a]">
            제출 시각 {fmtDateTime(submission.submittedAt)}
          </p>
        </section>
      ),
    });

    const textSection = (key: string, heading: string, text: string) =>
      blocks.push({
        key: `${problem.id}-${key}`,
        node: (
          <div>
            <ReportHeading>{heading}</ReportHeading>
            <p className="whitespace-pre-line text-sm leading-relaxed">{text}</p>
          </div>
        ),
      });
    textSection("desc", "문제", problem.desc);
    textSection("input", "입력 형식", problem.input);
    textSection("output", "출력 형식", problem.output);
    textSection("constraints", "제한 조건", problem.constraints);

    problem.examples.forEach((ex, i) => {
      blocks.push({
        key: `${problem.id}-example-${i}`,
        node: (
          <div>
            <ReportHeading>
              {problem.examples.length > 1 ? `예제 ${i + 1}` : "예제"}
            </ReportHeading>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="mb-1 text-xs font-bold text-[#55636a]">예제 입력</p>
                <ReportPre text={ex.input} empty="(입력 없음)" />
              </div>
              <div>
                <p className="mb-1 text-xs font-bold text-[#55636a]">예제 출력</p>
                <ReportPre text={ex.output} empty="(출력 없음)" />
              </div>
            </div>
          </div>
        ),
      });
    });

    blocks.push({
      key: `${problem.id}-code-heading`,
      keepWithNext: true,
      node: <ReportHeading>정답 풀이 (제출한 코드)</ReportHeading>,
    });
    blocks.push(
      ...preBlocks(`${problem.id}-code`, submission.code, "(코드 없음)", "정답 풀이 (계속)"),
    );

    blocks.push({
      key: `${problem.id}-result-heading`,
      keepWithNext: true,
      node: (
        <div>
          <ReportHeading>실행 결과</ReportHeading>
          <p className="text-sm leading-relaxed">
            채점 결과: {submission.allPassed ? "통과" : "미통과"} ({submission.passedCount}/
            {submission.totalCount}
            {!submission.allPassed && submission.firstFailed !== null
              ? `, 첫 실패 ${submission.firstFailed}번`
              : ""}
            )
          </p>
        </div>
      ),
    });

    if (submission.compileLog) {
      blocks.push({
        key: `${problem.id}-compile-label`,
        keepWithNext: true,
        node: <p className="mb-1 mt-2 text-xs font-bold text-[#b3401f]">컴파일 메시지</p>,
      });
      blocks.push(
        ...preBlocks(`${problem.id}-compile`, submission.compileLog, "", "컴파일 메시지 (계속)"),
      );
    }

    if (submission.lastRun) {
      const lastRun = submission.lastRun;
      blocks.push({
        key: `${problem.id}-lastrun-heading`,
        keepWithNext: true,
        node: <p className="mb-1 mt-4 text-sm font-bold">마지막 실행 (제출 전 실행 버튼)</p>,
      });
      blocks.push({
        key: `${problem.id}-lastrun-stdin-label`,
        keepWithNext: true,
        node: <p className="mb-1 text-xs font-bold text-[#55636a]">표준 입력</p>,
      });
      blocks.push(
        ...preBlocks(`${problem.id}-lastrun-stdin`, lastRun.stdin, "(입력 없음)", "표준 입력 (계속)"),
      );
      blocks.push({
        key: `${problem.id}-lastrun-stdout-label`,
        keepWithNext: true,
        node: (
          <p className="mb-1 mt-2 text-xs font-bold text-[#55636a]">
            출력
            {lastRun.exitCode !== null ? ` · 종료 코드 ${lastRun.exitCode}` : ""}
          </p>
        ),
      });
      blocks.push(
        ...preBlocks(`${problem.id}-lastrun-stdout`, lastRun.stdout, "(출력 없음)", "출력 (계속)"),
      );
      if (lastRun.stderr.trim() !== "") {
        blocks.push({
          key: `${problem.id}-lastrun-stderr-label`,
          keepWithNext: true,
          node: <p className="mb-1 mt-1 text-xs font-bold text-[#b3401f]">표준 오류</p>,
        });
        blocks.push(
          ...preBlocks(`${problem.id}-lastrun-stderr`, lastRun.stderr, "", "표준 오류 (계속)"),
        );
      }
    }
  }

  return blocks;
}

/** 블록 높이 실측값으로 A4 시트 배치를 계산한다. */
function packReportSheets(blocks: ReportBlock[], heights: number[]): number[][] {
  const usable = REPORT_USABLE_HEIGHT_MM * MM_PX;
  const sheets: number[][] = [];
  let current: number[] = [];
  let remaining = usable;
  const startNewSheet = () => {
    if (current.length > 0) sheets.push(current);
    current = [];
    remaining = usable;
  };
  blocks.forEach((block, i) => {
    const h = heights[i] ?? 0;
    if (block.forceNewSheet && current.length > 0) startNewSheet();
    const nextH = block.keepWithNext ? (heights[i + 1] ?? 0) : 0;
    if (current.length > 0 && h + nextH > remaining) startNewSheet();
    current.push(i);
    remaining -= h;
  });
  if (current.length > 0) sheets.push(current);
  return sheets.length > 0 ? sheets : [[]];
}

function ReportDocument({
  name,
  studentId,
  score,
  items,
}: {
  name: string;
  studentId: string;
  score: string;
  items: { problem: Problem & { level: Level }; submission: Submission }[];
}) {
  const blocks = useMemo(
    () => buildReportBlocks(name, studentId, score, items),
    [name, studentId, score, items],
  );
  // 블록 높이 실측값을 상태로 두고 시트 배치는 렌더링 때 계산한다.
  // 문제 선택·초기화로 블록 수가 바뀌어도 이전 배치의 인덱스가 남아
  // 범위를 벗어나지 않는다. 측정 전에는 높이 0으로 배치하고, 측정 후
  // 실제 높이로 다시 나눈다.
  const [blockHeights, setBlockHeights] = useState<number[]>([]);
  const sheets = useMemo(
    () => packReportSheets(blocks, blocks.map((_, i) => blockHeights[i] ?? 0)),
    [blocks, blockHeights],
  );
  const measurerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const root = measurerRef.current;
      if (!root) return;
      const heights = blocks.map((_, i) => {
        const el = root.querySelector<HTMLElement>(`[data-report-block="${i}"]`);
        return el ? el.getBoundingClientRect().height : 0;
      });
      if (!heights.some((h) => h > 0)) return;
      setBlockHeights((prev) =>
        JSON.stringify(prev) === JSON.stringify(heights) ? prev : heights,
      );
    };
    measure();
    let cancelled = false;
    // 웹폰트 적용 후 높이가 달라질 수 있어 한 번 더 측정한다.
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    }).catch(() => {});
    const timer = setTimeout(measure, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [blocks]);

  return (
    <article className="report-doc" data-sheet-count={sheets.length}>
      {/* 높이 측정용 숨은 사본: 인쇄 본문 폭(182mm)으로 렌더링해 잰다. */}
      <div
        ref={measurerRef}
        aria-hidden="true"
        className="report-measurer"
        style={{ width: `${REPORT_CONTENT_WIDTH_MM}mm` }}
      >
        {blocks.map((block, i) => (
          <div key={block.key} data-report-block={i} className="report-block">
            {block.node}
          </div>
        ))}
      </div>

      {/* A4 시트 단위 미리보기: 인쇄 시 시트 한 장이 PDF 한 페이지가 된다. */}
      <div className="report-sheets">
        {sheets.map((sheet, sheetIndex) => (
          <section key={sheetIndex} className="report-sheet" data-report-sheet={sheetIndex + 1}>
            <div className="report-sheet-body">
              {sheet.map((blockIndex) => (
                <div key={blocks[blockIndex]!.key} className="report-block">
                  {blocks[blockIndex]!.node}
                </div>
              ))}
            </div>
            <footer className="report-sheet-footer">
              {sheetIndex + 1} / {sheets.length}
            </footer>
          </section>
        ))}
      </div>
    </article>
  );
}
