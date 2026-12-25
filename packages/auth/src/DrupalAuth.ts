import { XhrInterface, XhrResponse, SessionInterface } from "@drupal-js-sdk/interfaces";
import { Drupal } from "@drupal-js-sdk/core";
interface DrupalAuthUser {
  uid: string;
  roles: string[];
  name: string;
}
interface DrupalAuthStore {
  csrf_token?: string;
  logout_token?: string;
  current_user?: DrupalAuthUser;
}
export class DrupalAuth {
  readonly SESSION_KEY = "DRUPAL_AUTH.SESSION";

  drupal: Drupal;
  client: XhrInterface;
  store: DrupalAuthStore = {
    csrf_token: undefined,
    logout_token: undefined,
    current_user: {
      uid: "0",
      roles: ["anonymous"],
      name: "Anonymous",
    },
  };
  session: SessionInterface;

  constructor(drupal: Drupal) {
    this.drupal = drupal;
    this.client = drupal.getClientService();
    this.session = this.drupal.getSessionService();
    this.store = this.getDrupalSession();
    // Defer fetching token; caller should invoke init() explicitly.
  }

  /**
   * Explicit initialization to fetch CSRF token and set default header.
   */
  public async init(): Promise<void> {
    await this.getSessionToken();
  }

  private getDrupalSession(): DrupalAuthStore {
    let sessionData: DrupalAuthStore = this.session.getItem(this.SESSION_KEY);
    if (sessionData === null || sessionData === undefined) {
      sessionData = {};
    }
    return sessionData;
  }

  private setDrupalSession() {
    this.session.setItem(this.SESSION_KEY, this.store);
  }

  /**
   * Clears the auth state and the CSRF header.
   */
  private clearDrupalSession() {
    this.store = {
      csrf_token: undefined,
      logout_token: undefined,
      current_user: {
        uid: "0",
        roles: ["anonymous"],
        name: "Anonymous",
      },
    };
    this.setDrupalSession();
    this.client.addDefaultHeaders({ "X-CSRF-Token": "" });
  }

  refreshUserSession(): Promise<XhrResponse> {
    return this.getSessionToken();
  }

  public getSessionToken(): Promise<XhrResponse> {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    };
    return this.client.call("get", "/session/token", config).then((response) => {
      const data = response.data;
      this.store.csrf_token = data;
      this.client.addDefaultHeaders({ "X-CSRF-Token": data });
      return response;
    });
  }

  public login(name: string, pass: string): Promise<XhrResponse> {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
      params: {
        _format: "json",
      },
      data: {
        name,
        pass,
      },
    };
    return this.client.call("post", "/user/login", config).then((response) => {
      const data = response.data;
      this.store = data;
      this.setDrupalSession();
      this.client.addDefaultHeaders({ "X-CSRF-Token": data.csrf_token });
      // Hint: consumers may hook an auth state change here
      // via custom interceptors/events.
      // @todo: add examples in guide.
      return response;
    });
  }

  public loginStatus(): Promise<boolean> {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
      params: {
        _format: "json",
      },
    };
    return this.client.call("get", "/user/login_status", config).then((response) => {
      // Drupal sends "0" or "1" as plain text. Some clients turn that into a number.
      return String(response.data).trim() === "1";
    });
  }

  /**
   * Logs out and checks the result with Drupal.
   *
   * @param logoutToken - Needed when the user did not log in with login(), see
   *   logout(). Without any token, only Drupal versions that do not ask for a
   *   confirmation log the user out.
   * @returns Whether the user is logged out now. Rejects when Drupal cannot be
   *   asked.
   */
  public async forcedLogout(logoutToken?: string): Promise<boolean> {
    const token = logoutToken ?? this.store.logout_token;
    try {
      if (token) {
        await this.logout(token);
      } else {
        await this.client.call("get", "/user/logout", { withCredentials: true });
      }
    } catch {
      // Drupal also refuses when the user is logged out already or the token is
      // too old. The login status tells which one it is.
    }
    if (await this.loginStatus()) {
      return false;
    }
    this.clearDrupalSession();
    return true;
  }

  /**
   * Logs out.
   *
   * @param logoutToken - Drupal only accepts a logout with this token. login()
   *   stores it. For a user who logged in elsewhere, Drupal has to provide it:
   *   \Drupal::csrfToken()->get('user/logout').
   */
  public logout(logoutToken?: string): Promise<XhrResponse> {
    const tokenParam = logoutToken ?? this.store.logout_token ?? "";
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
      params: {
        _format: "json",
        token: tokenParam,
      },
    };
    return this.client
      .addDefaultHeaders({ "X-CSRF-Token": this.store.csrf_token ?? "" })
      .call("post", "/user/logout", config)
      .then((response) => {
        this.clearDrupalSession();
        return response;
      });
  }

  public passwordResetByUserName(name: string): Promise<XhrResponse> {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
      params: {
        _format: "json",
      },
      data: {
        name,
      },
    };
    return this.client.call("post", "/user/password", config).then((response) => {
      // @TODO Reset user is authenticated status.
      return response;
    });
  }

  public passwordResetByMail(mail: string): Promise<XhrResponse> {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
      params: {
        _format: "json",
      },
      data: {
        mail,
      },
    };
    return this.client.call("post", "/user/password", config).then((response) => {
      // @TODO Reset user is authenticated status.
      return response;
    });
  }

  public register(name: string, mail: string): Promise<XhrResponse> {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
      params: {
        _format: "json",
      },
      data: {
        name: {
          value: name,
        },
        mail: {
          value: mail,
        },
      },
    };
    return this.client.call("post", "/user/register", config).then((response) => {
      // @TODO Reset user is authenticated status.
      return response;
    });
  }
}
