import { useMemo, useSyncExternalStore } from "react";
import { train, type RideSample } from "./rangeModel";

const KEY = "chargewise.rides.v1";
const listeners = new Set<() => void>();
let cache: RideSample[] | null = null;

function read(): RideSample[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as RideSample[]) : [];
    cache = Array.isArray(parsed)
      ? parsed.filter((s) => s && s.features && s.actualWh > 0 && s.predictedWh > 0)
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

/** Returns false when the browser blocks storage (private mode, quota). */
function write(next: RideSample[]): boolean {
  cache = next;
  let ok = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    ok = false;
  }
  listeners.forEach((l) => l());
  return ok;
}

export const rides = {
  add: (s: RideSample | RideSample[]) =>
    write([...(Array.isArray(s) ? s : [s]), ...read()].slice(0, 500)),
  remove: (id: string) => write(read().filter((s) => s.id !== id)),
  clearDemo: () => write(read().filter((s) => !s.demo)),
  clearAll: () => write([]),
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

export function useRides() {
  const list = useSyncExternalStore(subscribe, read, read);
  const model = useMemo(() => train(list), [list]);
  return { rides: list, model };
}
