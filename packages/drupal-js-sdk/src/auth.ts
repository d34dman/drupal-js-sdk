import { DrupalError } from "./error";
import type { Http } from "./http";

/** Drupal leaves out what the user may not see. */
export interface User {
  uid?: string;
  name?: string;
  roles?: string[];
}

export type TokenStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export class Auth {
  private readonly http: Http;
  private readonly storage: TokenStorage;
  private readonly key: string;

  constructor(http: Http, storage: TokenStorage = getDefaultStorage()) {
    this.http = http;
    this.storage = storage;
    this.key = `drupal-js-sdk:logout-token:${http.baseURL}`;
  }

  /** Logs the user in. */
  async login(name: string, pass: string): Promise<User> {
    const result = await this.post<{
      current_user?: User;
      csrf_token: string;
      logout_token: string;
    }>("/user/login", { name, pass });
    this.http.setToken(result.csrf_token);
    this.storage.setItem(this.key, result.logout_token);
    return result.current_user ?? {};
  }

  /** Asks Drupal whether the user is logged in. */
  async isLoggedIn(): Promise<boolean> {
    const status = await this.http.request("/user/login_status", {
      query: { _format: "json" },
      cache: "no-store",
    });
    return String(status).trim() === "1";
  }

  /**
   * Logs the user out. Throws when the user is still logged in afterwards.
   *
   * @param token - Only for a user who did not log in with login(). Drupal has
   *   to provide it: \Drupal::csrfToken()->get('user/logout').
   */
  async logout(token?: string): Promise<void> {
    const stored = this.storage.getItem(this.key);
    // Any of them can be from an earlier session.
    const isDone =
      (await this.tryLogout(stored)) ||
      (token !== stored && (await this.tryLogout(token))) ||
      // The user may have logged out in another tab.
      !(await this.isLoggedIn());
    if (!isDone) {
      throw new DrupalError(
        stored || token
          ? "Drupal refused the logout token, so the user is still logged in."
          : "Drupal needs a logout token for a user who did not log in with login().",
        { status: 403 }
      );
    }
    this.http.setToken();
    this.storage.removeItem(this.key);
  }

  /** Sends a mail to reset the password, if there is such a user. */
  async resetPassword(user: { name: string } | { mail: string }): Promise<void> {
    await this.post("/user/password", user);
  }

  /** Creates an account. Needs the REST resource "User registration". */
  async register(user: { name: string; mail: string; pass?: string }): Promise<void> {
    await this.post(
      "/user/register",
      Object.fromEntries(Object.entries(user).map(([field, value]) => [field, { value }]))
    );
  }

  private async tryLogout(token: string | null | undefined): Promise<boolean> {
    if (!token) return false;
    try {
      await this.post("/user/logout", undefined, { token });
      return true;
    } catch (error) {
      if (error instanceof DrupalError && error.status === 403) return false;
      throw error;
    }
  }

  private post<T>(path: string, json?: unknown, query: Record<string, string> = {}): Promise<T> {
    return this.http.request<T>(path, {
      method: "POST",
      json,
      query: { _format: "json", ...query },
      // Drupal does not check it here, or only for users who are logged in.
      csrf: false,
    });
  }
}

const getDefaultStorage = (): TokenStorage => {
  try {
    // Shared by all tabs, like the session. Not globalThis: Node.js has a
    // localStorage too, which all users of a server would share.
    if (typeof window !== "undefined") {
      // Some web views have none.
      const storage = window.localStorage as Storage | null | undefined;
      if (storage) return storage;
    }
  } catch {
    // Browsers can block it.
  }
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
};
