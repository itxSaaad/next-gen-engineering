// A conservative illustrative gate. Thresholds must be agreed for the actual service.
export function canaryDecision({ samples, errors, minimum, maxErrorRate }) {
  if (![samples, errors, minimum].every(Number.isInteger) || samples < 0 || errors < 0 ||
      errors > samples || minimum < 1 || !Number.isFinite(maxErrorRate) ||
      maxErrorRate < 0 || maxErrorRate > 1) throw new Error('invalid measurements');
  if (samples < minimum) return 'pause';
  return errors / samples > maxErrorRate ? 'rollback' : 'promote';
}

