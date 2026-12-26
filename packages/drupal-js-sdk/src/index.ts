import { Auth, type TokenStorage } from "./auth";
import { Http, type HttpOptions, type RequestOptions } from "./http";
import { Menu } from "./menu";

export type { Auth, TokenStorage, User } from "./auth";
export { DrupalError } from "./error";
export type { Credentials, Query, QueryValue, RequestOptions } from "./http";
export type { Menu, MenuItem } from "./menu";

export interface DrupalSDKOptions extends HttpOptions {
  /** Keeps the logout token. By default the localStorage, otherwise the memory. */
  storage?: TokenStorage;
}

/** A client for one Drupal site and one user. On a server, create one per request. */
export class DrupalSDK {
  readonly auth: Auth;
  readonly menu: Menu;
  private readonly http: Http;

  constructor(options: DrupalSDKOptions) {
    this.http = new Http(options);
    this.auth = new Auth(this.http, options.storage);
    this.menu = new Menu(this.http);
  }

  /**
   * Sends a request to any route of the site and returns the data: parsed JSON,
   * text, or null without content. Throws a DrupalError when it fails.
   */
  request<T = unknown>(path: string, options?: RequestOptions): Promise<T> {
    return this.http.request<T>(path, options);
  }

  /**
   * Like request(), but returns the response, for example to read its headers.
   */
  fetch(path: string, options?: RequestOptions): Promise<Response> {
    return this.http.fetch(path, options);
  }
}
