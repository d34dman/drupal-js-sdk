import { expect, test } from "vitest";
import { encodePathSegment } from "..";

test("encodePathSegment keeps a value in its part of the path", () => {
  expect(encodePathSegment("main")).toBe("main");
  expect(encodePathSegment("../user/1?a#b")).toBe("..%2Fuser%2F1%3Fa%23b");
  expect(() => encodePathSegment("..")).toThrow();
  expect(() => encodePathSegment(".")).toThrow();
});
