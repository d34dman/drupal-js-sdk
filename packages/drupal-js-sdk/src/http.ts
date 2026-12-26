import { createError, DrupalError } from "./error";

export type QueryValue =
  string | number | boolean | null | undefined | QueryValue[] | { [key: string]: QueryValue };

/** A string, an object, or an instance of DrupalJsonApiParams. */
export type Query =
  string | URLSearchParams | { getQueryString(): string } | { [key: string]: QueryValue };

export interface RequestOptions extends RequestInit {
  /** Sent as JSON. With this or a body, the default method is POST. */
  json?: unknown;
  query?: Query;
  /** Milliseconds until the request is given up. */
  timeout?: number;
}

/** For routes that do not check the CSRF token. */
export interface InternalOptions extends RequestOptions {
  csrf?: false;
}

/** Basic auth, or a function that returns a token for "Authorization: Bearer". */
export type Credentials = { username: string; password: string } | (() => string | Promise<string>);

export interface HttpOptions {
  /** The URL of the site. A path like "/" works in browsers. */
  baseURL: string;
  /** Used instead of the session cookie. */
  auth?: Credentials;
  /** The CSRF token, if the page has it already. A refused one is replaced. */
  csrfToken?: string | undefined;
  /** Headers for each request to the site. */
  headers?: HeadersInit;
  /** Replaces the global fetch. */
  fetch?: typeof fetch;
}

const TOKEN_HEADER = "X-CSRF-Token";

export class Http {
  readonly baseURL: string;
  private readonly options: HttpOptions;
  private token?: Promise<string>;

  constructor(options: HttpOptions) {
    this.options = options;
    this.baseURL = options.baseURL;
    if (options.csrfToken) this.setToken(options.csrfToken);
  }

  /** Returns the data of the answer: parsed JSON, text, or null without content. */
  async request<T = unknown>(path: string, options: InternalOptions = {}): Promise<T> {
    const headers = new Headers(options.headers);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    const response = await this.fetch(path, { ...options, headers });
    return (await this.guard(options, () => read(response), response.status)) as T;
  }

  /** Like the global fetch, but for the site, and it throws a DrupalError. */
  async fetch(path: string, options: InternalOptions = {}): Promise<Response> {
    const { json, query, timeout, csrf, ...init } = options;
    const url = this.getUrl(path, query);
    const isOwnSite = url.origin === this.getBase().origin;
    const headers = new Headers(isOwnSite ? this.options.headers : undefined);
    new Headers(init.headers).forEach((value, name) => headers.set(name, value));

    if (json !== undefined) {
      init.body = JSON.stringify(json);
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    }
    // fetch() does not change "patch" to "PATCH".
    const method = (init.method ?? (init.body == null ? "GET" : "POST")).toUpperCase();

    if (isOwnSite && this.options.auth && !headers.has("Authorization")) {
      headers.set("Authorization", await getAuthorization(this.options.auth));
    }
    // With the session cookie, Drupal wants a token for each change.
    const needsToken =
      csrf !== false &&
      isOwnSite &&
      !this.options.auth &&
      !["GET", "HEAD", "OPTIONS", "TRACE"].includes(method) &&
      !headers.has(TOKEN_HEADER);

    const signals = [init.signal, timeout === undefined ? undefined : AbortSignal.timeout(timeout)];
    const signal = AbortSignal.any(signals.filter((item) => item != null));
    const send = () =>
      this.guard(options, () =>
        (this.options.fetch ?? globalThis.fetch)(url.href, {
          // The session cookie is not used together with other credentials.
          credentials: isOwnSite && !this.options.auth ? "include" : "omit",
          ...init,
          method,
          headers,
          signal,
        })
      );

    const token = needsToken ? await this.getToken() : undefined;
    if (token !== undefined) headers.set(TOKEN_HEADER, token);
    let response = await send();

    if (response.status === 403 && token !== undefined && !(init.body instanceof ReadableStream)) {
      // The session may have changed, for example with a login in another tab.
      this.setToken();
      const newToken = await this.getToken();
      if (newToken !== token) {
        headers.set(TOKEN_HEADER, newToken);
        response = await send();
      }
    }
    if (!response.ok && response.status !== 304) {
      throw createError(response, await read(response).catch(() => undefined));
    }
    return response;
  }

  /** Sets the CSRF token. Without one, the next change asks Drupal for it. */
  setToken(token?: string): void {
    this.token = token === undefined ? undefined : Promise.resolve(token);
  }

  private getToken(): Promise<string> {
    if (!this.token) {
      const token = this.request<string>("/session/token");
      this.token = token;
      // Try again next time.
      token.catch(() => {
        if (this.token === token) this.token = undefined;
      });
    }
    return this.token;
  }

  private getBase(): URL {
    const page = typeof location === "undefined" ? undefined : location.href;
    if (!URL.canParse(this.baseURL, page)) {
      throw new TypeError(`baseURL "${this.baseURL}" must be a full URL outside of browsers.`);
    }
    return new URL(this.baseURL, page);
  }

  private getUrl(path: string, query?: Query): URL {
    const base = this.getBase();
    const isAbsolute = /^([a-z][a-z\d+.-]*:)?\/\//i.test(path);
    const url = isAbsolute
      ? new URL(path, base)
      : new URL(`${base.origin}${base.pathname.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`);
    const search = toSearch(query);
    if (search) url.search += `${url.search ? "&" : "?"}${search}`;
    return url;
  }

  /** Turns errors without an answer into a DrupalError. */
  private async guard<T>(options: RequestOptions, run: () => Promise<T>, status = 0): Promise<T> {
    try {
      return await run();
    } catch (cause) {
      // The app aborted the request, so it gets its own reason.
      if (options.signal?.aborted) throw cause;
      const isTimeout = cause instanceof DOMException && cause.name === "TimeoutError";
      throw new DrupalError(
        isTimeout
          ? `No answer within ${options.timeout} ms.`
          : `The request failed: ${cause instanceof Error ? cause.message : String(cause)}`,
        { status, cause, isTimeout }
      );
    }
  }
}

/** Encodes a value for a path. "." and ".." would lead to another path. */
export const encodeSegment = (value: string): string => {
  if (["", ".", ".."].includes(value)) {
    throw new TypeError(`"${value}" cannot be part of a path.`);
  }
  return encodeURIComponent(value);
};

const read = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (text === "") return null;
  return /[/+]json\b/i.test(response.headers.get("Content-Type") ?? "") ? JSON.parse(text) : text;
};

const getAuthorization = async (auth: Credentials): Promise<string> => {
  if (typeof auth === "function") return `Bearer ${await auth()}`;
  // btoa() only takes Latin-1.
  const bytes = new TextEncoder().encode(`${auth.username}:${auth.password}`);
  return `Basic ${btoa(String.fromCharCode(...bytes))}`;
};

const toSearch = (query: Query | undefined): string => {
  if (query === undefined) return "";
  if (typeof query === "string") return query.replace(/^\?/, "");
  if (query instanceof URLSearchParams) return query.toString();
  if ("getQueryString" in query && typeof query.getQueryString === "function") {
    return query.getQueryString();
  }
  // Nested values like PHP reads them: a[b]=1, a[]=1.
  const search = new URLSearchParams();
  const add = (name: string, value: QueryValue): void => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item, index) =>
        add(`${name}[${typeof item === "object" ? index : ""}]`, item)
      );
    } else if (typeof value === "object") {
      Object.entries(value).forEach(([key, item]) => add(`${name}[${key}]`, item));
    } else {
      search.append(name, String(value));
    }
  };
  Object.entries(query as Record<string, QueryValue>).forEach(([key, value]) => add(key, value));
  return search.toString();
};
