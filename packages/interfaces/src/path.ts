/**
 * Encodes a value for use as one part of a URL path.
 *
 * @throws Error for "." and "..": URLs resolve them even when encoded, so the
 *   request would go to another path.
 */
export const encodePathSegment = (value: string): string => {
  if (value === "." || value === "..") {
    throw new Error(`"${value}" cannot be a part of a URL path`);
  }
  return encodeURIComponent(value);
};
