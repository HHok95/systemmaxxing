import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/generated/catalog.json'), 'utf8'))
const quizSrc = fs.readFileSync(path.join(root, 'src/data/quizzes.ts'), 'utf8')
const lessonIds = new Set(catalog.lessons.map((lesson) => lesson.id))
const moduleIds = new Set(
  catalog.lessons.filter((lesson) => lesson.moduleId !== 'reference').map((lesson) => lesson.moduleId),
)

const errors = []
if (moduleIds.size !== 20) errors.push(`expected 20 modules, found ${moduleIds.size}`)
if (catalog.glossary.length < 80) errors.push(`glossary too small: ${catalog.glossary.length}`)

const counts = new Map()
const kinds = new Map()
for (const match of quizSrc.matchAll(/item\(\s*'([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'([^']+)',/g)) {
  const [, , moduleId, lessonId, kind] = match
  counts.set(moduleId, (counts.get(moduleId) ?? 0) + 1)
  if (!kinds.has(moduleId)) kinds.set(moduleId, new Set())
  kinds.get(moduleId).add(kind)
  if (!lessonIds.has(lessonId)) errors.push(`quiz lesson missing: ${lessonId}`)
  if (!lessonId.startsWith(`${moduleId}/`)) errors.push(`quiz ${lessonId} is not in ${moduleId}`)
}

for (const moduleId of moduleIds) {
  const count = counts.get(moduleId) ?? 0
  if (count < 6) errors.push(`${moduleId} has ${count} questions (need at least 6)`)
  const kindSet = kinds.get(moduleId) ?? new Set()
  for (const kind of ['concept', 'tradeoff', 'scenario']) {
    if (!kindSet.has(kind)) errors.push(`${moduleId} is missing a ${kind} question`)
  }
}

const referenced = new Set([...quizSrc.matchAll(/item\(\s*'[^']+',\s*'[^']+',\s*'([^']+)'/g)].map((m) => m[1]))
if (referenced.size < 40) errors.push(`quiz links only ${referenced.size} distinct lessons`)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`checks ok: ${[...counts.values()].reduce((a, b) => a + b, 0)} questions across ${counts.size} modules`)
