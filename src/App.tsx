import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, type ProgressResult, type RunResult, type SubmitResult } from "./api";
import { ALL_PROBLEMS, LEVELS, starterCode, type Level, type Problem } from "./problems";
import { CodeEditor } from "./editor";
import { ciciCheer, ciciPoint, ciciThink, ciciWave } from "./assets-data";

const LEVEL_COLOR: Record<Level, string> = {
  basic: "var(--accent)",
  inter: "var(--sky)",
  adv: "var(--coral)",
};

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
  const [runResult, setRunResult] = useState<{ id: string; r: RunResult } | null>(null);
  const [submitResult, setSubmitResult] = useState<{ id: string; r: SubmitResult } | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selected: Problem & { level: Level } =
    ALL_PROBLEMS.find((p) => p.id === selectedId) ?? ALL_PROBLEMS[0]!;
  const code = codes[selected.id] ?? progress.get(selected.id)?.draftCode ?? starterCode(selected);
  const selectedProgress = progress.get(selected.id);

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
        .then((r) => setRunResult({ id: selected.id, r }))
        .catch(() => setActionError(true))
        .finally(() => setRunPending(false));
    },
  };
  const submit = {
    isPending: submitPending,
    isError: actionError,
    mutate: () => {
      setSubmitPending(true);
      setActionError(false);
      api
        .submitCode({ problemId: selected.id, code })
        .then((r) => {
          setSubmitResult({ id: selected.id, r });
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
          <div className="ml-auto hidden items-center gap-2 sm:flex">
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
                  GCC · C17
                </span>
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
                  onClick={() => submit.mutate()}
                  className="flex-1 rounded-xl bg-[var(--coral)] py-2.5 font-bold text-white disabled:opacity-50"
                >
                  {submit.isPending ? "채점 중…" : "제출 채점"}
                </button>
              </div>
              <p className="mt-2 text-center text-xs text-[var(--dim)]">
                실행·제출하면 작성한 코드와 입력값이 외부 컴파일 서비스(Wandbox)로 전송돼요.
              </p>
              {submit.isPending && (
                <p className="mt-2 text-center text-xs text-[var(--dim)]">
                  숨은 테스트로 채점하고 있어요. 무한 반복문이 있으면 최대 45초 걸릴 수 있어요.
                </p>
              )}

              {submitResult && submitResult.id === selected.id && (
                <SubmitBanner r={submitResult.r} />
              )}
              {runResult && runResult.id === selected.id && <RunPanel r={runResult.r} />}
              {(run.isError || submit.isError) && (
                <p className="mt-3 rounded-xl bg-[var(--surface-alt)] p-3 text-sm text-[var(--coral)]" role="alert">
                  컴파일 서비스와 통신하지 못했어요. 잠시 후 다시 시도해 주세요.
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
