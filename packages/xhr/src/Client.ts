import { XhrRequestConfig, XhrResponse } from "@drupal-js-sdk/interfaces";
import { DrupalError } from "@drupal-js-sdk/error";

interface JsonErrorResponseType {
  code: number;
  error: string;
}

/**
 * Whether the URL is absolute: "<scheme>://" or "//", see RFC 3986.
 */
export const isAbsoluteURL = (url: string): boolean => /^([a-z][a-z\d+\-.]*:)?\/\//i.test(url);

const getOrigin = (url: string): string | undefined => {
  try {
    return new URL(url, typeof location === "undefined" ? undefined : location.href).origin;
  } catch {
    return undefined;
  }
};

export abstract class Client {
  /**
   * Returns the default options that may be used for a request to this URL.
   *
   * The default headers, for example the CSRF token, and the credentials are
   * meant for the Drupal site at baseURL. A request to another site does not get
   * them. Without a baseURL, there is nothing to compare with.
   */
  protected getDefaultsFor(
    url: string,
    defaults: Partial<XhrRequestConfig>,
    baseURL?: string
  ): Partial<XhrRequestConfig> {
    if (!baseURL || !isAbsoluteURL(url)) return defaults;
    const origin = getOrigin(url);
    if (origin !== undefined && origin === getOrigin(baseURL)) return defaults;
    return { ...defaults, headers: undefined, auth: undefined, withCredentials: undefined };
  }

  public getDrupalError(response: XhrResponse): DrupalError {
    // Transform the error into an instance of DrupalError by trying to parse
    // the error string as JSON
    let error;
    const data = response.data;
    if (
      typeof data === "string" ||
      typeof data === "undefined" ||
      typeof data === "number" ||
      typeof data === "boolean"
    ) {
      error = new DrupalError(DrupalError.CONNECTION_FAILED, `Xhr method failed: ${data}`);
    } else if (data.responseText === undefined) {
      error = new DrupalError(
        DrupalError.CONNECTION_FAILED,
        `Xhr method failed: ${JSON.stringify(data)}`
      );
    } else if (typeof data.responseText === "string") {
      try {
        const errorJSON: JsonErrorResponseType = JSON.parse(data.responseText);
        error = new DrupalError(errorJSON.code, errorJSON.error);
      } catch (exception) {
        // If we fail to parse the error text, that's okay.
        error = new DrupalError(
          DrupalError.INVALID_JSON,
          `Received an error with invalid JSON from server: ${data.responseText}`
        );
      }
    } else {
      error = new DrupalError(
        DrupalError.INVALID_JSON,
        `Received an error with invalid JSON from server: ${data.responseText}`
      );
    }
    return error;
  }
}
