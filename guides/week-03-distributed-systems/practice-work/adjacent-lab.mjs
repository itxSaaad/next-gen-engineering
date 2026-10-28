// Discrete seconds. Work can complete in the same second it is admitted.
export function simulateQueue(rates, capacity, limit) {
  if (![capacity, limit, ...rates].every(n => Number.isInteger(n) && n >= 0)) throw new Error('nonnegative integers required');
  let waiting = 0, rejected = 0, completed = 0;
  return rates.map(arrivals => {
    const accepted = Math.min(arrivals, Math.max(0, limit - waiting));
    rejected += arrivals - accepted;
    waiting += accepted;
    const done = Math.min(waiting, capacity);
    waiting -= done;
    completed += done;
    return { waiting, rejected, completed };
  });
}

