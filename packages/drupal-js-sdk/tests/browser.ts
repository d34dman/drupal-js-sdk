/** A fetch() that keeps cookies, like a browser. */
export const createBrowser = () => {
  const cookies = new Map<string, string>();
  const requests: { method: string; url: string; headers: Headers }[] = [];

  const browserFetch: typeof fetch = async (input, init = {}) => {
    const headers = new Headers(init.headers);
    requests.push({
      method: init.method ?? "GET",
      url: input as string,
      headers: new Headers(headers),
    });
    if (init.credentials !== "omit" && cookies.size > 0) {
      headers.set("Cookie", [...cookies].map((cookie) => cookie.join("=")).join("; "));
    }
    const response = await fetch(input, { ...init, headers });
    response.headers.getSetCookie().forEach((cookie) => {
      const [, name = "", value = ""] = /^([^=]+)=([^;]*)/.exec(cookie) ?? [];
      if (value === "deleted") cookies.delete(name);
      else cookies.set(name, value);
    });
    return response;
  };

  return { fetch: browserFetch, cookies, requests };
};
