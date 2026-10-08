import { useEffect, useState } from "react";

type ResourceState<T> = { key: string; data?: T; error?: string };

/**
 * `key` dəyişəndə `load` yenidən çağırılır (key = null → sorğu yoxdur).
 * Yüklənmə vəziyyəti açardan hesablanır, effektdə state sıfırlamaq lazım deyil.
 */
export function useApiResource<T>(key: string | null, load: () => Promise<T>) {
  const [state, setState] = useState<ResourceState<T> | null>(null);

  useEffect(() => {
    if (key === null) return;
    let cancelled = false;

    load().then(
      (data) => {
        if (!cancelled) setState({ key, data });
      },
      (err: unknown) => {
        if (!cancelled) {
          setState({ key, error: err instanceof Error ? err.message : "Xəta" });
        }
      },
    );

    return () => {
      cancelled = true;
    };
    // `load` yalnız `key`-dəki dəyərlərdən asılıdır
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = key !== null && state?.key === key ? state : null;

  return {
    data: current?.data,
    error: current?.error ?? null,
    loading: key !== null && current === null,
  };
}
