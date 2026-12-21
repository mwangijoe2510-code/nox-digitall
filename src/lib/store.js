// Browser storage that never throws. Some browsers block localStorage / sessionStorage (private tabs, "block all cookies",
// in-app browsers). A thrown SecurityError used to be able to crash a whole page, so every read and write goes through here
// and quietly falls back to memory for that visit.
const mem = { local: new Map(), session: new Map() }
const make = (kind) => {
  const get = () => { try { return kind === 'local' ? window.localStorage : window.sessionStorage } catch { return null } }
  return {
    getItem(k) { try { const s = get(); if (s) { const v = s.getItem(k); if (v !== null) return v } } catch { /* blocked */ } return mem[kind].has(k) ? mem[kind].get(k) : null },
    setItem(k, v) { mem[kind].set(k, String(v)); try { get()?.setItem(k, String(v)) } catch { /* blocked or full: memory copy is kept */ } },
    removeItem(k) { mem[kind].delete(k); try { get()?.removeItem(k) } catch { /* blocked */ } },
  }
}
export const ls = make('local')
export const ss = make('session')
