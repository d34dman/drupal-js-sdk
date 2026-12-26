/**
 * Tests for what is hard to cause with a real Drupal.
 */
import { afterEach, describe, expect, test, vi } from "vitest";

import { DrupalError, DrupalSDK, type DrupalSDKOptions } from "../src/index";

const json = (data: unknown, status = 200) => Response.json(data, { status });

const create = (
  answer: (url: string) => Response | Promise<Response>,
  options: Partial<DrupalSDKOptions> = {}
) => {
  const fetch = vi.fn((url: string, _init: RequestInit) => Promise.resolve(answer(url)));
  const sdk = new DrupalSDK({
    baseURL: "https://drupal.test/base/",
    fetch: fetch as unknown as typeof globalThis.fetch,
    ...options,
  });
  const getHeaders = (call = 0) => new Headers(fetch.mock.calls[call]?.[1].headers);
  return { sdk, fetch, getHeaders };
};

afterEach(() => void vi.unstubAllGlobals());

describe("other sites", () => {
  test.each([
    "https://other.test/x",
    "//other.test/x",
    "HTTPS://other.test/x",
    "http://drupal.test/x",
  ])("%s gets no credentials", async (url) => {
    const { sdk, fetch, getHeaders } = create(() => json({}), {
      headers: { "X-Secret": "1" },
      auth: () => "token",
    });
    await sdk.request(url, { json: {} });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]?.[1].credentials).toBe("omit");
    expect([...getHeaders().keys()].sort()).toEqual(["accept", "content-type"]);
  });

  test("get no CSRF token", async () => {
    const { sdk, fetch, getHeaders } = create(() => json({}));
    await sdk.request("https://other.test/x", { json: {} });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(getHeaders().has("X-CSRF-Token")).toBe(false);
  });

  test.each(["/\\other.test/x", " //other.test", "https:other.test", "../../x", "@other.test"])(
    "%j stays on the site",
    async (path) => {
      const { sdk, fetch } = create(() => json({}));
      await sdk.request(path);
      expect(new URL(fetch.mock.calls[0]?.[0] ?? "").origin).toBe("https://drupal.test");
    }
  );
});

describe("URL", () => {
  test("keeps the folder of the site and both queries", async () => {
    const { sdk, fetch } = create(() => json({}));
    await sdk.request("/a?x=1", { query: { y: "ä&b" } });
    await sdk.request("b", { query: "?z=1" });
    await sdk.request("https://drupal.test/base/next?page=2");
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "https://drupal.test/base/a?x=1&y=%C3%A4%26b",
      "https://drupal.test/base/b?z=1",
      "https://drupal.test/base/next?page=2",
    ]);
  });

  test("can be a path in a browser only", async () => {
    const { sdk, fetch } = create(() => json({}), { baseURL: "/" });
    await expect(sdk.request("/a")).rejects.toThrow("must be a full URL outside of browsers");
    vi.stubGlobal("location", { href: "https://page.test/some/page" });
    await sdk.request("/a");
    expect(fetch.mock.calls[0]?.[0]).toBe("https://page.test/a");
  });

  test.each(["", ".", ".."])("the menu name %j is refused", async (name) => {
    const { sdk, fetch } = create(() => json({}));
    await expect(sdk.menu.getMenu(name)).rejects.toThrow(TypeError);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("CSRF token", () => {
  test("is not asked for again when a refusal has another reason", async () => {
    const { sdk, fetch } = create((url) =>
      url.endsWith("/session/token") ? new Response("same") : json({ message: "No access" }, 403)
    );
    await expect(sdk.request("/x", { json: {} })).rejects.toThrow("No access");
    // Token, request, token.
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  test("is asked for again after a failure", async () => {
    let isDown = true;
    const { sdk, getHeaders } = create((url) => {
      if (!url.endsWith("/session/token")) return json({});
      return isDown ? new Response("", { status: 503 }) : new Response("token");
    });
    await expect(sdk.request("/x", { json: {} })).rejects.toMatchObject({ status: 503 });
    isDown = false;
    await sdk.request("/x", { json: {} });
    expect(getHeaders(2).get("X-CSRF-Token")).toBe("token");
  });

  test("from the page is used, and an empty one is not", async () => {
    const answer = (url: string) => (url.endsWith("/token") ? new Response("new") : json({}));
    const withToken = create(answer, { csrfToken: "page" });
    await withToken.sdk.request("/x", { json: {} });
    expect(withToken.fetch).toHaveBeenCalledTimes(1);
    expect(withToken.getHeaders().get("X-CSRF-Token")).toBe("page");

    const empty = create(answer, { csrfToken: "" });
    await empty.sdk.request("/x", { json: {} });
    expect(empty.getHeaders(1).get("X-CSRF-Token")).toBe("new");
  });

  test("from the page is not sent to other sites or with other credentials", async () => {
    const other = create(() => json({}), { csrfToken: "page" });
    await other.sdk.request("https://other.test/x", { json: {} });
    expect(other.getHeaders().has("X-CSRF-Token")).toBe(false);

    const bearer = create(() => json({}), { csrfToken: "page", auth: () => "token" });
    await bearer.sdk.request("/x", { json: {} });
    expect(bearer.getHeaders().has("X-CSRF-Token")).toBe(false);
  });

  test("is not shared by instances", async () => {
    const first = create((url) => (url.endsWith("/token") ? new Response("one") : json({})));
    const second = create((url) => (url.endsWith("/token") ? new Response("two") : json({})));
    await Promise.all([
      first.sdk.request("/x", { json: {} }),
      second.sdk.request("/x", { json: {} }),
    ]);
    expect(first.getHeaders(1).get("X-CSRF-Token")).toBe("one");
    expect(second.getHeaders(1).get("X-CSRF-Token")).toBe("two");
  });
});

test("a token function is asked for each request", async () => {
  let count = 0;
  const { sdk, getHeaders } = create(() => json({}), {
    auth: () => Promise.resolve(`token-${++count}`),
  });
  await sdk.request("/x");
  await sdk.request("/x");
  expect(getHeaders(1).get("Authorization")).toBe("Bearer token-2");
});

describe("answers", () => {
  test("without content are null", async () => {
    const { sdk } = create(() => new Response(null, { status: 204 }));
    expect(await sdk.request("/x")).toBeNull();
  });

  test("with status 304 are not an error", async () => {
    const { sdk } = create(() => new Response(null, { status: 304 }));
    expect((await sdk.fetch("/x", { headers: { "If-None-Match": "1" } })).status).toBe(304);
  });

  test("with invalid JSON are an error with the status", async () => {
    const { sdk } = create(
      () => new Response("{", { headers: { "Content-Type": "application/json" } })
    );
    await expect(sdk.request("/x")).rejects.toMatchObject({ name: "DrupalError", status: 200 });
  });

  test("with an HTML error page keep it as data", async () => {
    const { sdk } = create(
      () => new Response("<h1>", { status: 500, headers: { "Content-Type": "text/html" } })
    );
    await expect(sdk.request("/x")).rejects.toMatchObject({
      message: "Drupal answered with status 500.",
      status: 500,
      data: "<h1>",
    });
  });
});

describe("without an answer", () => {
  const never = (init: RequestInit) =>
    new Promise<Response>((_, reject) => {
      init.signal?.addEventListener("abort", () => reject(init.signal?.reason as Error));
    });
  const createHanging = () =>
    new DrupalSDK({
      baseURL: "https://drupal.test",
      fetch: ((_: string, init: RequestInit) => never(init)) as typeof fetch,
    });

  test("the network error is the cause", async () => {
    const cause = new TypeError("fetch failed");
    const { sdk } = create(() => Promise.reject(cause));
    await expect(sdk.request("/x")).rejects.toMatchObject({
      name: "DrupalError",
      status: 0,
      isTimeout: false,
      cause,
    });
  });

  test("the timeout is told", async () => {
    await expect(createHanging().request("/x", { timeout: 5 })).rejects.toMatchObject({
      message: "No answer within 5 ms.",
      status: 0,
      isTimeout: true,
    });
  });

  test("an abort by the app keeps its reason", async () => {
    const controller = new AbortController();
    const promise = createHanging().request("/x", { signal: controller.signal, timeout: 1000 });
    const reason = new Error("Left the page");
    controller.abort(reason);
    await expect(promise).rejects.toBe(reason);
  });
});

test("an error during logout is not taken for a logout", async () => {
  const { sdk } = create((url) =>
    url.includes("/user/login?")
      ? json({ csrf_token: "a", logout_token: "b" })
      : new Response("", { status: 500 })
  );
  expect(await sdk.auth.login("a", "b")).toEqual({});
  await expect(sdk.auth.logout()).rejects.toMatchObject({ status: 500 });
});

test.each([
  {
    name: "blocks",
    page: {
      get localStorage() {
        throw new Error("blocked");
      },
    },
  },
  { name: "has no", page: { localStorage: null } },
])("works when the browser $name storage", async ({ page }) => {
  vi.stubGlobal("window", page);
  const { sdk, fetch } = create((url) =>
    url.includes("/user/login?")
      ? json({ csrf_token: "a", logout_token: "b" })
      : new Response(null, { status: 204 })
  );
  await sdk.auth.login("a", "b");
  await sdk.auth.logout();
  expect(fetch.mock.calls[1]?.[0]).toContain("token=b");
});

test("errors are DrupalErrors", () => {
  expect(new DrupalError("x")).toMatchObject({ name: "DrupalError", status: 0, fields: {} });
});
