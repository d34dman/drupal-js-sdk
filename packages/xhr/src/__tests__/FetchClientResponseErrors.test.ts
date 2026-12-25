import { expect, test, vi, type Mock } from "vitest";
import { FetchClient } from "..";

global.fetch = vi.fn(() =>
  Promise.resolve({
    data: JSON.stringify({}),
    ok: false,
    status: 200,
    statusText: "ok",
    json: () => {
      return { foo: "bar" };
    },
  })
) as Mock;

test("setclient", async () => {
  const config = {
    baseURL: "https://drupal-js-sdk-demo.d34dman.com",
  };
  const client = new FetchClient(config);
  expect.assertions(1);
  await expect(client.call("GET", "/system/menu/main/linkset")).rejects.toThrow();
});
