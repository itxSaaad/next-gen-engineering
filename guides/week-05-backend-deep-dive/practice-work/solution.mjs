export class ExpiringCache {
  constructor({ now, ttl }) {
    this.now = now;
    this.ttl = ttl;
    this.entries = new Map();
  }
  set(key, value) { this.entries.set(key, { value, expires: this.now() + this.ttl }); }
  get(key) {
    const entry = this.entries.get(key);
    if (!entry || this.now() >= entry.expires) {
      this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }
  invalidate(key) { this.entries.delete(key); }
}

export class TokenBucket {
  constructor({ now, capacity, refillPerSecond }) {
    this.now = now;
    this.capacity = capacity;
    this.refillPerSecond = refillPerSecond;
    this.tokens = capacity;
    this.last = now();
  }
  spend(cost = 1) {
    if (!(cost > 0) || cost > this.capacity) return false;
    const time = Math.max(this.last, this.now());
    this.tokens = Math.min(this.capacity, this.tokens + (time - this.last) * this.refillPerSecond / 1000);
    this.last = time;
    if (this.tokens < cost) return false;
    this.tokens -= cost;
    return true;
  }
}
