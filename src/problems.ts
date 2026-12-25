// 문제 공개 명세 타입과 단계별 문제 목록.
// 정답 코드와 채점용 숨은 테스트는 이 파일(클라이언트)에 절대 포함하지 않는다.
// 숨은 테스트 기대 출력은 평문으로 포함하지 않고 해시만 src/tests-hash.ts에 있다.

import { BASIC } from "./problems-basic";
import { INTER } from "./problems-inter";
import { ADV } from "./problems-adv";

export type Level = "basic" | "inter" | "adv";

export interface Problem {
  id: string;
  title: string;
  tags: string[];
  desc: string;
  input: string;
  output: string;
  constraints: string;
  examples: { input: string; output: string }[];
  /** 시작 코드에 포함할 헤더 목록. starter가 있으면 무시된다. */
  inc: string[];
  /** 시작 코드 전체를 지정해야 하는 문제(함수 작성 등)만 사용. */
  starter?: string;
  /** 개념 → 접근 → 구현 3단계 힌트. 정답 코드는 포함하지 않는다. */
  hints: [string, string, string];
}

export const LEVELS: { key: Level; label: string; problems: Problem[] }[] = [
  { key: "basic", label: "기초", problems: BASIC },
  { key: "inter", label: "심화", problems: INTER },
  { key: "adv", label: "고급", problems: ADV },
];

export const ALL_PROBLEMS: (Problem & { level: Level })[] = LEVELS.flatMap(
  (l) => l.problems.map((p) => ({ ...p, level: l.key })),
);

export function starterCode(p: Problem): string {
  if (p.starter) return p.starter;
  const includes = p.inc.map((h) => `#include <${h}>`).join("\n");
  return `${includes}\n\nint main(void) {\n    // 여기에 코드를 작성하세요.\n    return 0;\n}\n`;
}
