const expected = process.env.EXPECTED_VERSION;
if (!expected) {
  console.error('EXPECTED_VERSION is required');
  process.exit(1);
}
try {
  const response = await fetch('http://127.0.0.1:8080/api/meta', { signal: AbortSignal.timeout(2000) });
  const data = await response.json();
  if (!response.ok || data.version !== expected) process.exit(1);
} catch {
  process.exit(1);
}

