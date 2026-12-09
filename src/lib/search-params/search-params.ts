/** Next's search params as a page receives them (`?a=1&a=2` gives an array). */
export type SearchParams = Record<string, string | string[] | undefined>;

/** The first value of a search param, trimmed, or `undefined` when absent or empty. */
export const firstParam = (params: SearchParams, key: string): string | undefined => {
  const value = params[key];
  const first = (Array.isArray(value) ? value[0] : value)?.trim();

  return first ? first : undefined;
};
