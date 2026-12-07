// The star count on the site is asked for at build, with no token. Whatever
// GitHub answers, the build goes on: the link then has no number.
import { afterEach, expect, test, vi } from "vitest";

async function stars(fetch: typeof globalThis.fetch): Promise<string | undefined> {
  vi.resetModules();
  vi.stubGlobal("fetch", fetch);
  const module = await import("../../site/src/data/stars.ts");
  return module.stars;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("GitHub cannot be reached: no number, and no error", async () => {
  expect(await stars(() => Promise.reject(new Error("offline")))).toBeUndefined();
});

test("GitHub refuses, as it does for a private repository: no number", async () => {
  expect(await stars(() => Promise.resolve(new Response("{}", { status: 404 })))).toBeUndefined();
});

test("a count is shown as it is, and in thousands from a thousand up", async () => {
  const answer = (count: number) => () =>
    Promise.resolve(new Response(JSON.stringify({ stargazers_count: count })));
  expect(await stars(answer(87))).toBe("87");
  expect(await stars(answer(1234))).toBe("1.2k");
});

test("no token is sent with the question", async () => {
  let headers: HeadersInit | undefined;
  await stars((_, init) => {
    headers = init?.headers;
    return Promise.resolve(new Response("{}"));
  });
  expect(JSON.stringify(headers).toLowerCase()).not.toContain("authorization");
});
