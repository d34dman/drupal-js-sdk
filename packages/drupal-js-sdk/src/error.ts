export interface DrupalErrorOptions {
  status?: number;
  fields?: Record<string, string[]>;
  data?: unknown;
  cause?: unknown;
  isTimeout?: boolean;
}

/** A request that failed. */
export class DrupalError extends Error {
  override readonly name = "DrupalError";

  /** The HTTP status, or 0 when there was no answer. */
  readonly status: number;

  /** Validation messages per field, for example `{ mail: ["..."] }`. */
  readonly fields: Record<string, string[]>;

  /** The answer of the server: parsed JSON, or text. */
  readonly data: unknown;

  /** Whether the `timeout` of the request was over. */
  readonly isTimeout: boolean;

  constructor(message: string, options: DrupalErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.status = options.status ?? 0;
    this.fields = options.fields ?? {};
    this.data = options.data;
    this.isTimeout = options.isTimeout ?? false;
  }
}

interface JsonApiError {
  title?: string;
  detail?: string;
  source?: { pointer?: string };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Creates the error for an answer with a status that is not OK. */
export const createError = (response: Response, data: unknown): DrupalError => {
  const fields: Record<string, string[]> = {};
  const add = (path: string, message: string) => {
    (fields[path] ??= []).push(message);
  };
  let message = "";

  if (isObject(data) && Array.isArray(data.errors)) {
    // JSON:API. The detail of a validation error starts with the field.
    const messages = (data.errors as JsonApiError[]).map((error) => {
      const detail = error.detail ?? error.title ?? "";
      const [, path] =
        /^\/data\/(?:attributes|relationships)\/(.+)$/.exec(error.source?.pointer ?? "") ?? [];
      if (!path) return detail;
      const text = detail.replace(/^[\w./]+: /, "");
      add(path.replaceAll("/", "."), text);
      return text;
    });
    message = messages.filter(Boolean).join("\n");
  } else if (isObject(data) && typeof data.message === "string") {
    // The user routes and REST. Validation errors are lines: "field: message".
    const [first = "", ...lines] = data.message.trim().split("\n");
    message = data.message.trim();
    if (first.startsWith("Unprocessable Entity") && lines.length > 0) {
      const messages = lines.map((line) => {
        const [, path, text] = /^([\w.]+): (.*)$/.exec(line) ?? [];
        if (path && text !== undefined) add(path, text);
        return text ?? line;
      });
      message = messages.join("\n");
    }
  }

  return new DrupalError(message || `Drupal answered with status ${response.status}.`, {
    status: response.status,
    fields,
    data,
  });
};
