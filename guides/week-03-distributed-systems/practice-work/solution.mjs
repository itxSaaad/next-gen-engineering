export function simulateQueue({ initial = 0, arrivals, capacity, seconds }) {
  let backlog = initial;
  const history = [];
  for (let second = 1; second <= seconds; second++) {
    const completed = Math.min(backlog + arrivals, capacity);
    backlog += arrivals - completed;
    history.push({ second, backlog, completed });
  }
  return { backlog, history };
}

export function percentile(samples, p) {
  if (!samples.length || p <= 0 || p > 100) throw new Error('Invalid percentile');
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil(p / 100 * sorted.length) - 1];
}
