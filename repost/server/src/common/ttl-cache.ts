export class TtlCache<T> {
  private store = new Map<string, { value: T; expiresAt: number }>();

  constructor(
    private readonly ttlMs: number,
    private readonly maxEntries = 500,
  ) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T) {
    const now = Date.now();
    this.store.delete(key);

    if (this.store.size >= this.maxEntries) {
      for (const [k, entry] of this.store) {
        if (now > entry.expiresAt) this.store.delete(k);
      }
      // Hələ də doludursa, ən köhnə qeydləri at (Map daxiletmə sırasını saxlayır)
      for (const k of this.store.keys()) {
        if (this.store.size < this.maxEntries) break;
        this.store.delete(k);
      }
    }

    this.store.set(key, { value, expiresAt: now + this.ttlMs });
  }

  delete(key: string) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }
}
