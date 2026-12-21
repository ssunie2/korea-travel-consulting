// 실행: node --test lib/next-config.test.ts
// next.config.ts 의 htmlLimitedBots(링크 미리보기 로봇 목록)는 Next.js 기본 목록을 옮겨 적고 카카오를 더한 것이다 (써니 2026-12-16).
// Next 를 올리면 기본 목록이 바뀔 수 있어서, 옮겨 적은 목록이 기본 목록을 빠짐없이 담는지 여기서 지킨다 (뮤조 리뷰 2026-12-21).
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import nextConfig from "../next.config.ts";

const require = createRequire(import.meta.url);
const { HTML_LIMITED_BOT_UA_RE } = require("next/dist/shared/lib/router/utils/html-bots.js") as {
  HTML_LIMITED_BOT_UA_RE: RegExp;
};

test("링크 미리보기 로봇 목록은 Next 기본 목록을 빠짐없이 담는다", () => {
  const ours = nextConfig.htmlLimitedBots;
  assert.ok(ours instanceof RegExp, "htmlLimitedBots 가 정규식이 아니다");
  const mine = ours.source.split("|");
  for (const bot of HTML_LIMITED_BOT_UA_RE.source.split("|")) {
    assert.ok(mine.includes(bot), `Next 기본 목록의 '${bot}' 가 빠졌다 — next.config.ts 의 htmlLimitedBots 를 새 기본 목록에 맞춰 고친다`);
  }
  assert.equal(ours.flags, HTML_LIMITED_BOT_UA_RE.flags, "대소문자 구분 설정이 기본 목록과 다르다");
});

test("카카오 미리보기 로봇도 목록에 있다", () => {
  const ours = nextConfig.htmlLimitedBots as RegExp;
  assert.ok(ours.test("kakaotalk-scrap/1.0; +https://devtalk.kakao.com/t/scrap/33984"));
  assert.ok(ours.test("facebookexternalhit/1.1; kakaotalk-scrap/1.0"));
  assert.ok(!ours.test("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"), "보통 휴대폰 브라우저까지 로봇으로 잡으면 안 된다");
});
