export type City = { id: string; name: string; code: string };
type Snapshot = { cities: City[]; loading: boolean; complete: boolean; error: boolean };
const empty: Snapshot = { cities: [], loading: false, complete: false, error: false };
const stores = new Map<string, ReturnType<typeof createStore>>();
function createStore(language: "ar" | "en", base: string) {
  let snapshot = empty;
  const pages = new Map<number, City[]>();
  let lastPage = 1;
  let controller: AbortController | undefined;
  let running: Promise<void> | undefined;
  const listeners = new Set<() => void>();
  function update(values: Partial<Snapshot>) {
    snapshot = { ...snapshot, ...values };
    listeners.forEach(listener => listener());
  }
  async function fetchPage(page: number, signal: AbortSignal) {
    const response = await fetch(base.replace(/\/$/, "") + "/cities?page=" + page, {
      headers: { Accept: "application/json", "Accept-Language": language }, credentials: "omit",
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
    const body = await response.json();
    if (!response.ok || body?.result !== true || !Array.isArray(body.data)) throw new Error("Unable to load cities");
    if (body.pagination?.current_page !== undefined && body.pagination.current_page !== page) throw new Error("Unexpected city page");
    if (signal.aborted) return;
    const cities: City[] = body.data.flatMap((item: Record<string, unknown> | null) => item && typeof item.name === "string" && item.name.trim() && typeof item.code === "string" && /^[A-Z]{3}$/.test(item.code) && (typeof item.id === "number" || typeof item.id === "string") ? [{ id: String(item.id), name: item.name, code: item.code }] : []);
    pages.set(page, cities);
    if (page === 1) lastPage = Number.isInteger(body.pagination?.last_page) && body.pagination.last_page > 0 ? body.pagination.last_page : 1;
    update({ cities: Array.from(new Map(Array.from(pages.entries()).sort(([a], [b]) => a - b).flatMap(([, items]) => items).map(city => [city.code, city])).values()) });
  }
  function start() {
    if (running || snapshot.complete || !listeners.size) return;
    controller = new AbortController();
    const signal = controller.signal;
    update({ loading: true, error: false });
    running = (async () => {
      try {
        if (!pages.has(1)) await fetchPage(1, signal);
        let next = 2;
        await Promise.all(Array.from({ length: Math.min(4, Math.max(0, lastPage - 1)) }, async () => {
          while (!signal.aborted && next <= lastPage) {
            const page = next++;
            if (!pages.has(page)) await fetchPage(page, signal);
          }
        }));
        if (!signal.aborted) update({ loading: false, complete: true });
      } catch {
        if (!signal.aborted) { controller?.abort(); update({ loading: false, error: true }); }
      }
    })().finally(() => {
      running = undefined;
      if (signal.aborted && !snapshot.error && listeners.size) start();
    });
  }
  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => empty,
    subscribe(listener: () => void) {
      listeners.add(listener); start();
      return () => { listeners.delete(listener); if (!listeners.size) { controller?.abort(); if (snapshot.loading) update({ loading: false }); } };
    },
    retry: () => { update({ error: false }); start(); },
  };
}
export function cityDirectory(language: "ar" | "en") {
  const base = process.env.NEXT_PUBLIC_KATARA_API_BASE_URL ?? "https://katara.tawajood.com/api";
  const key = JSON.stringify([base, language]);
  let store = stores.get(key);
  if (!store) { store = createStore(language, base); stores.set(key, store); }
  return store;
}
