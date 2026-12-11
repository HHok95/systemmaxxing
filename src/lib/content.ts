const loaders = import.meta.glob('../../content/**/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

const byFile = new Map<string, () => Promise<string>>()
for (const [key, loader] of Object.entries(loaders)) {
  const marker = '/content/'
  const index = key.lastIndexOf(marker)
  if (index >= 0) byFile.set(key.slice(index + marker.length), loader)
}

export function loadMarkdown(file: string) {
  const loader = byFile.get(file)
  if (!loader) return Promise.reject(new Error(`Missing chapter: ${file}`))
  return loader()
}
