import { expect, test } from "vitest";
import { Drupal } from "@drupal-js-sdk/core";
import { StorageInMemory } from "@drupal-js-sdk/storage";
import { FetchClient } from "@drupal-js-sdk/xhr";
import { DrupalAuth } from "..";

/**
 * Answers like Drupal 11: the login status is plain text, and a logout without a
 * valid token leaves the user logged in.
 */
const createDrupal = (loggedIn: boolean) => {
  const site = { loggedIn, token: "valid-token", requests: [] as string[], body: "" };
  const text = (data: string) =>
    new Response(data, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const json = (data: unknown) =>
    new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
  const request = async (path: string, init: RequestInit): Promise<Response> => {
    const url = new URL(path);
    site.requests.push(`${init.method} ${url.pathname}`);
    switch (`${init.method} ${url.pathname}`) {
      case "get /user/login_status":
        return text(site.loggedIn ? "1" : "0");
      case "post /user/login":
        site.body = String(init.body);
        site.loggedIn = true;
        return json({
          current_user: { uid: "2", name: "alice" },
          csrf_token: "csrf",
          logout_token: site.token,
        });
      case "post /user/logout":
        if (!site.loggedIn || url.searchParams.get("token") !== site.token) {
          return new Response("{}", { status: 403 });
        }
        site.loggedIn = false;
        return new Response(null, { status: 204 });
      default:
        // GET /user/logout ends at the confirmation form.
        return new Response("<form></form>", { headers: { "Content-Type": "text/html" } });
    }
  };
  const sdk = new Drupal({ baseURL: "http://www.example.com" });
  const client = new FetchClient({ baseURL: "http://www.example.com" });
  client.setClient(request as any);
  sdk.setClientService(client);
  sdk.setSessionService(new StorageInMemory());
  return { site, auth: new DrupalAuth(sdk) };
};

test("loginStatus understands plain text", async () => {
  expect(await createDrupal(false).auth.loginStatus()).toBe(false);
  expect(await createDrupal(true).auth.loginStatus()).toBe(true);
});

test("login sends the name and the password, and forcedLogout uses its token", async () => {
  const { site, auth } = createDrupal(false);
  await auth.login("alice", "secret");
  expect(JSON.parse(site.body)).toEqual({ name: "alice", pass: "secret" });
  expect(await auth.forcedLogout()).toBe(true);
  expect(site.loggedIn).toBe(false);
  expect(auth.store.logout_token).toBeUndefined();
});

test("logout and forcedLogout accept a token for a user who logged in elsewhere", async () => {
  const first = createDrupal(true);
  expect((await first.auth.logout("valid-token")).status).toBe(204);
  expect(first.site.loggedIn).toBe(false);
  const second = createDrupal(true);
  expect(await second.auth.forcedLogout("valid-token")).toBe(true);
  expect(second.site.loggedIn).toBe(false);
});

test("forcedLogout tells when the user is still logged in", async () => {
  const { auth } = createDrupal(true);
  expect(await auth.forcedLogout()).toBe(false);
  expect(await auth.forcedLogout("old-token")).toBe(false);
});

test("forcedLogout succeeds and clears the state when the user is logged out already", async () => {
  const { site, auth } = createDrupal(false);
  await auth.login("alice", "secret");
  site.loggedIn = false;
  expect(await auth.forcedLogout()).toBe(true);
  expect(auth.store.current_user?.uid).toBe("0");
});

test("forcedLogout rejects when Drupal cannot be reached", async () => {
  const { auth } = createDrupal(true);
  (auth.client as FetchClient).setClient((() => Promise.reject(new Error("offline"))) as any);
  await expect(auth.forcedLogout()).rejects.toBeDefined();
});
