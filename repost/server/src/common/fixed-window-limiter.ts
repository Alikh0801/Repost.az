/** Açar üzrə sabit pəncərəli sayğac; yaddaşı maxKeys ilə məhdudlaşdırılır. */
export class FixedWindowLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly windowMs: number,
    private readonly maxKeys = 10_000,
  ) {}

  count(key: string): number {
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= Date.now()) return 0;
    return entry.count;
  }

  hit(key: string): number {
    const now = Date.now();
    const entry = this.hits.get(key);
    if (entry && entry.resetAt > now) {
      entry.count += 1;
      return entry.count;
    }

    this.hits.delete(key);
    this.makeRoom(now);
    this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
    return 1;
  }

  reset(key: string) {
    this.hits.delete(key);
  }

  private makeRoom(now: number) {
    if (this.hits.size < this.maxKeys) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
    for (const key of this.hits.keys()) {
      if (this.hits.size < this.maxKeys) break;
      this.hits.delete(key);
    }
  }
}
