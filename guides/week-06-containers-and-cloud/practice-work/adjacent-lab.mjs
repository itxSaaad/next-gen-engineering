// Inspect a supplied OCI-style index fixture. This does not run an image.
export function findVariant(index, os, architecture) {
  return (index.manifests ?? []).find(item =>
    item.platform?.os === os && item.platform?.architecture === architecture
  )?.digest ?? null;
}

