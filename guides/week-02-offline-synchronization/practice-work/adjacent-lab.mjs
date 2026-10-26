// Scalar fields only. Missing fields and coupled invariants need domain-specific handling.
export function mergeScalars(base, local, remote) {
  const result = {};
  const conflicts = [];
  for (const key of Object.keys(base)) {
    if (!(key in local) || !(key in remote)) throw new Error('all fields required');
    const b = base[key], l = local[key], r = remote[key];
    if (Object.is(l, r) || Object.is(r, b)) result[key] = l;
    else if (Object.is(l, b)) result[key] = r;
    else conflicts.push(key);
  }
  return { result, conflicts };
}

