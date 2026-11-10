// A snapshot projection, refreshed explicitly by the caller.
export function makeDailyTotals() {
  let snapshot = new Map();
  return {
    refresh(rows) {
      const next = new Map();
      for (const { day, amountMinor } of rows) {
        next.set(day, (next.get(day) ?? 0) + amountMinor);
      }
      snapshot = next;
    },
    total(day) { return snapshot.get(day) ?? 0; }
  };
}

