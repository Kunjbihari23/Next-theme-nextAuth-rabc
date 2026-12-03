/** Query → lowercase words, for every-word matching and highlighting. */
export const searchWords = (query: string) =>
  query.toLowerCase().split(/\s+/).filter(Boolean);

/** True when every query word appears somewhere in `text` (any order, any case). */
export const matchesAllWords = (text: string, words: string[]) => {
  const haystack = text.toLowerCase();
  return words.every((w) => haystack.includes(w));
};
