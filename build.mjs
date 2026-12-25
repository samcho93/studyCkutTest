// 독립 실행본 빌드: src/ 를 assets/app.js + assets/app.css 로 번들합니다.
// 사용법: bun install && bun run build
// 일러스트는 src/assets-data.ts 에 base64 데이터 URI로 내장돼 있어
// 결과물도 전부 UTF-8 텍스트입니다.

import tailwind from "bun-plugin-tailwind";

const result = await Bun.build({
  entrypoints: ["./src/main.tsx"],
  outdir: "./assets",
  naming: "app.[ext]",
  target: "browser",
  minify: true,
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  plugins: [tailwind],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
for (const out of result.outputs) {
  console.log(out.path, out.size, "bytes");
}
