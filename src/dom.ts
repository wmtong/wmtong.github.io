/* Small helpers for the page. */

/** An element that is known to be in the HTML. */
export const byId = <E extends HTMLElement = HTMLElement>(id: string): E => {
  const e = document.getElementById(id);
  if (!e) {
    throw new Error(`Missing #${id} in the page`);
  }
  return e as E;
};

/** Small settings kept in this browser. Does nothing where storage is turned off. */
export const keep = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | number): void {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      /* not kept this time */
    }
  },
};

/** The full address of a file in public/, from any page. */
const here = import.meta.url;
export const asset = (path: string): string => {
  const up = import.meta.env.DEV ? '/' : '../';
  return new URL(up + path, here).href;
};

export const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
