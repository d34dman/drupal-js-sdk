/**
 * Tests with a real Drupal, see tests/drupal/setup.sh.
 */
import { DrupalJsonApiParams } from "drupal-jsonapi-params";
import { describe, expect, inject, test } from "vitest";

import { DrupalError, DrupalSDK, type DrupalSDKOptions } from "../src/index";
import { createBrowser } from "./browser";

const baseURL = inject("drupalURL");
const echo = "/api/sdk-test/echo";

interface Echo {
  method: string;
  query: unknown;
  body: unknown;
  form: unknown;
  files: unknown;
  user: string;
}

const create = (options: Partial<DrupalSDKOptions> = {}) => {
  const browser = createBrowser();
  return { browser, sdk: new DrupalSDK({ baseURL, fetch: browser.fetch, ...options }) };
};

const getError = async (promise: Promise<unknown>): Promise<DrupalError> => {
  const error: unknown = await promise.then(
    () => undefined,
    (reason: unknown) => reason
  );
  expect(error).toBeInstanceOf(DrupalError);
  return error as DrupalError;
};

describe("auth", () => {
  test("logs in and out", async () => {
    const { sdk } = create();
    expect(await sdk.auth.isLoggedIn()).toBe(false);
    expect(await sdk.auth.login("älice", "päss")).toMatchObject({ name: "älice" });
    expect(await sdk.auth.isLoggedIn()).toBe(true);
    await sdk.auth.logout();
    expect(await sdk.auth.isLoggedIn()).toBe(false);
  });

  test("tells why a login failed", async () => {
    const error = await getError(create().sdk.auth.login("älice", "wrong"));
    expect(error.status).toBe(400);
    expect(error.message).toMatch(/unrecognized username or password/i);
  });

  test("logs out after a reload of the page", async () => {
    const { sdk, browser } = create();
    const items = new Map<string, string>();
    const storage = {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    };
    await new DrupalSDK({ baseURL, fetch: browser.fetch, storage }).auth.login("älice", "päss");
    expect(await sdk.auth.isLoggedIn()).toBe(true);
    await new DrupalSDK({ baseURL, fetch: browser.fetch, storage }).auth.logout();
    expect(await sdk.auth.isLoggedIn()).toBe(false);
    expect(items.size).toBe(0);
  });

  test("logs out a user who logged in elsewhere, with a token from the page", async () => {
    const { sdk, browser } = create();
    await new DrupalSDK({ baseURL, fetch: browser.fetch }).auth.login("älice", "päss");
    const error = await getError(sdk.auth.logout());
    expect(error.message).toMatch(/needs a logout token/);
    expect((await getError(sdk.auth.logout("wrong"))).message).toMatch(/refused the logout token/);
    await sdk.auth.logout(await sdk.request<string>("/api/sdk-test/logout-token"));
    expect(await sdk.auth.isLoggedIn()).toBe(false);
  });

  test("logs out when the stored token is from an earlier session", async () => {
    const { sdk, browser } = create();
    await sdk.auth.login("älice", "päss");
    browser.cookies.clear();
    await new DrupalSDK({ baseURL, fetch: browser.fetch }).auth.login("älice", "päss");
    await sdk.auth.logout(await sdk.request<string>("/api/sdk-test/logout-token"));
    expect(await sdk.auth.isLoggedIn()).toBe(false);
  });

  test("accepts a logout without a session", async () => {
    await expect(create().sdk.auth.logout()).resolves.toBeUndefined();
  });

  test("registers a user, who can log in", async () => {
    const { sdk } = create();
    const name = `user-${crypto.randomUUID()}`;
    await sdk.auth.register({ name, mail: `${name}@example.com`, pass: "secret" });
    expect(await sdk.auth.login(name, "secret")).toMatchObject({ name });
  });

  test("tells which fields are wrong in a registration", async () => {
    const error = await getError(
      create().sdk.auth.register({ name: "älice", mail: "not a mail", pass: "secret" })
    );
    expect(error.status).toBe(422);
    expect(error.fields.name?.[0]).toMatch(/already taken/);
    expect(Object.keys(error.fields).some((field) => field.startsWith("mail"))).toBe(true);
  });

  test("asks for a new password", async () => {
    await expect(create().sdk.auth.resetPassword({ name: "älice" })).resolves.toBeUndefined();
  });
});

describe("request", () => {
  test("sends changes with the CSRF token, also after a reload of the page", async () => {
    const { sdk, browser } = create();
    await sdk.auth.login("älice", "päss");
    const reloaded = new DrupalSDK({ baseURL, fetch: browser.fetch });
    const result = await reloaded.request<Echo>(echo, {
      method: "patch",
      json: { title: "Hällo" },
      query: { ids: [1, 2], filter: { status: true }, empty: undefined },
    });
    expect(result).toMatchObject({
      method: "PATCH",
      body: { title: "Hällo" },
      query: { ids: ["1", "2"], filter: { status: "true" } },
      user: "älice",
    });
  });

  test("gets the CSRF token once for changes at the same time", async () => {
    const { sdk, browser } = create();
    await sdk.auth.login("älice", "päss");
    const reloaded = new DrupalSDK({ baseURL, fetch: browser.fetch });
    browser.requests.length = 0;
    await Promise.all([1, 2, 3].map((id) => reloaded.request(echo, { json: { id } })));
    expect(browser.requests.filter(({ url }) => url.endsWith("/session/token"))).toHaveLength(1);
  });

  test("gets a new CSRF token when the session changed", async () => {
    const { sdk, browser } = create();
    await sdk.auth.login("älice", "päss");
    browser.cookies.clear();
    await new DrupalSDK({ baseURL, fetch: browser.fetch }).auth.login("admin", "admin");
    expect(await sdk.request<Echo>(echo, { json: {} })).toMatchObject({ user: "admin" });
  });

  test("uses the CSRF token of the page until the session changed", async () => {
    const { sdk, browser } = create();
    await sdk.auth.login("älice", "päss");
    const csrfToken = await sdk.request<string>("/session/token");
    const onPage = new DrupalSDK({ baseURL, fetch: browser.fetch, csrfToken });
    const countTokenRequests = () =>
      browser.requests.filter(({ url }) => url.endsWith("/session/token")).length;

    browser.requests.length = 0;
    expect(await onPage.request<Echo>(echo, { json: {} })).toMatchObject({ user: "älice" });
    expect(countTokenRequests()).toBe(0);

    browser.cookies.clear();
    await sdk.auth.login("admin", "admin");
    expect(await onPage.request<Echo>(echo, { json: {} })).toMatchObject({ user: "admin" });
    expect(countTokenRequests()).toBe(1);
  });

  test("tells why a request was refused", async () => {
    const error = await getError(
      create().sdk.request("/api/sdk-test/logout-token", { query: { _format: "json" } })
    );
    expect(error.status).toBe(403);
    expect(error.message).toMatch(/authenticated/);
  });

  test("uploads files", async () => {
    const { sdk } = create();
    await sdk.auth.login("älice", "päss");
    const body = new FormData();
    body.set("name", "value");
    body.set("file", new Blob(["content"]), "test.txt");
    expect(await sdk.request<Echo>(echo, { body })).toMatchObject({
      method: "POST",
      form: { name: "value" },
      files: { file: "test.txt" },
    });
  });

  test("uses basic auth instead of the session", async () => {
    const { sdk, browser } = create({ auth: { username: "älice", password: "päss" } });
    expect(await sdk.request<Echo>(echo, { json: {} })).toMatchObject({ user: "älice" });
    expect(browser.requests).toHaveLength(1);
  });

  test("works with JSON:API, its errors, and drupal-jsonapi-params", async () => {
    const { sdk } = create({ auth: { username: "admin", password: "admin" } });
    const query = new DrupalJsonApiParams().addFilter("name", ["admin"], "IN").addPageLimit(1);
    const users = await sdk.request<{ data: unknown[] }>("/jsonapi/user/user", { query });
    expect(users.data).toMatchObject([{ attributes: { name: "admin" } }]);

    const error = await getError(
      sdk.request("/jsonapi/menu_link_content/menu_link_content", {
        json: {
          data: {
            type: "menu_link_content--menu_link_content",
            attributes: { menu_name: "main", link: { uri: "https://example.com" } },
          },
        },
        headers: { "Content-Type": "application/vnd.api+json" },
      })
    );
    expect(error.status).toBe(422);
    expect(error.fields.title).toEqual(["This value should not be null."]);
  });
});

describe("menu", () => {
  test("returns the tree", async () => {
    expect(await create().sdk.menu.getMenu("main")).toMatchObject([
      {
        name: "Parent",
        level: 1,
        items: [{ name: "Child", href: "https://example.com/", level: 2, items: [] }],
      },
    ]);
  });

  test("explains a missing menu", async () => {
    const error = await getError(create().sdk.menu.getMenu("missing"));
    expect(error.status).toBe(404);
    expect(error.message).toContain("/admin/config/services/linkset");
  });
});
