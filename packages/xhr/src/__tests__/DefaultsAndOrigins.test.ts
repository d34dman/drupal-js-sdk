import { expect, test, vi } from "vitest";
import { AxiosClient, FetchClient } from "..";

const baseURL = "https://drupal.example.com";
const auth = { username: "admin", password: "secret" };

const createFetchClient = (base?: string, config: Record<string, unknown> = { auth }) => {
  const sent: Array<{ url: string; init: any }> = [];
  const client = new FetchClient({
    baseURL: base,
    headers: { "X-CSRF-Token": "token" },
    ...config,
  });
  client.setClient(async (url: string, init: any) => {
    sent.push({ url, init: { ...init, headers: { ...init.headers } } });
    return new Response("{}", {
      headers: { "content-type": "application/json", etag: '"one"' },
    });
  });
  return { client, sent };
};

test.each([
  "https://other.example.com/x",
  "//other.example.com/x",
  "http://drupal.example.com/x",
  "https://drupal.example.com:8443/x",
  "https://drupal.example.com@other.example.com/x",
])("FetchClient sends no default credentials to %s", async (url) => {
  const { client, sent } = createFetchClient(baseURL);
  client.addDefaultOptions({ withCredentials: true });
  await client.call("POST", url);
  expect(sent[0].init.headers).toEqual({});
  expect(sent[0].init.credentials).toBe("same-origin");
});

test("FetchClient sends the defaults to its own site", async () => {
  const { client, sent } = createFetchClient(baseURL);
  await client.call("POST", "/x");
  await client.call("POST", "https://drupal.example.com/x");
  sent.forEach(({ init }) => {
    expect(init.headers["X-CSRF-Token"]).toBe("token");
    expect(init.headers.Authorization).toMatch(/^Basic /);
  });
  expect(sent).toHaveLength(2);
});

test("FetchClient keeps what a call to another site asks for itself", async () => {
  const { client, sent } = createFetchClient(baseURL);
  await client.call("GET", "https://other.example.com/x", { headers: { "X-Key": "1" } });
  expect(sent[0].init.headers).toEqual({ "X-Key": "1" });
});

test("FetchClient without a baseURL sends the defaults", async () => {
  const { client, sent } = createFetchClient();
  await client.call("POST", "https://drupal.example.com/x");
  expect(sent[0].init.headers["X-CSRF-Token"]).toBe("token");
});

test("FetchClient does not change the defaults with a request", async () => {
  const { client, sent } = createFetchClient(baseURL, {});
  await client.call("GET", "/one");
  await client.call("POST", "/two");
  expect(sent[0].init.headers["X-CSRF-Token"]).toBeUndefined();
  expect(sent[1].init.headers["X-CSRF-Token"]).toBe("token");
  expect(sent[1].init.headers["If-None-Match"]).toBeUndefined();
});

test("AxiosClient sends its default headers only to its own site", async () => {
  const request = vi.fn().mockResolvedValue({ data: "" });
  const client = new AxiosClient({ defaults: { baseURL }, request });
  client.addDefaultHeaders({ "X-CSRF-Token": "token" });
  await client.call("POST", "/x");
  await client.call("POST", "https://other.example.com/x");
  expect(request.mock.calls[0][0].headers).toEqual({ "X-CSRF-Token": "token" });
  expect(request.mock.calls[1][0].headers).toBeUndefined();
});
