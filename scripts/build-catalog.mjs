import fs from 'node:fs'
import path from 'node:path'
import GithubSlugger from 'github-slugger'

const root = process.cwd()
const contentDir = path.join(root, 'content')
const outDir = path.join(root, 'src', 'generated')
const outFile = path.join(outDir, 'catalog.json')

const SOURCE = {
  repo: 'https://github.com/ombharatiya/ai-system-design-guide',
  commit: '10bdeb25e7e461247d25634f2cc4a0800ae368f6',
  license: 'MIT',
  copyright: 'Copyright (c) 2026 Om Bharatiya',
}

const ROOT_FILES = [
  ['README.md', 'overview'],
  ['GLOSSARY.md', 'glossary'],
  ['PATTERNS.md', 'patterns'],
  ['COURSES.md', 'courses'],
  ['TRANSITION_GUIDE.md', 'transition-guide'],
  ['RESEARCH-RADAR.md', 'research-radar'],
  ['ai_evals_comprehensive_study_guide.md', 'evals-phoenix'],
  ['ai_evals_complete_guide_langwatch_langfuse.md', 'evals-langwatch'],
]

function fenceChar(line) {
  const match = /^( {0,3})(`{3,}|~{3,})/.exec(line)
  return match ? match[2][0] : null
}

function stripInline(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseFile(md) {
  const lines = md.split('\n')
  let fence = null
  let title = ''
  const headings = []
  const prose = []
  let paragraph = []
  const paragraphs = []
  let takeaways = []
  let inTakeaways = false
  const flush = () => {
    if (paragraph.length) {
      paragraphs.push(paragraph.join(' '))
      paragraph = []
    }
  }

  for (const line of lines) {
    const marker = fenceChar(line)
    if (marker) {
      if (!fence) fence = marker
      else if (marker === fence) fence = null
      flush()
      continue
    }
    if (fence) continue
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (heading) {
      flush()
      const depth = heading[1].length
      const raw = heading[2].replace(/<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim()
      const text = stripInline(raw)
      if (depth === 1 && !title) title = text
      else if (text) headings.push({ depth, text })
      inTakeaways = depth === 2 && /^key takeaways/i.test(text)
      if (depth === 2 && !/^key takeaways/i.test(text)) inTakeaways = false
      continue
    }
    if (inTakeaways && /^(\s*[-*]|\s*\d+\.)\s+/.test(line)) {
      takeaways.push(stripInline(line.replace(/^(\s*[-*]|\s*\d+\.)\s+/, '')))
    }
    if (!line.trim() || /^([-*_])\1{2,}\s*$/.test(line) || /^\|/.test(line) || /^>/.test(line)) {
      flush()
      continue
    }
    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      flush()
      continue
    }
    paragraph.push(line.trim())
    prose.push(line.trim())
  }
  flush()
  const summarySource = paragraphs.find((p) => stripInline(p).length > 24) ?? ''
  const words = md.split(/\s+/).filter(Boolean).length
  return {
    title: title || 'Untitled',
    summary: stripInline(summarySource).slice(0, 360),
    takeaways: takeaways.filter(Boolean).slice(0, 6),
    headings: headings.slice(0, 80),
    words,
    minutes: Math.max(1, Math.round(words / 220)),
    search: stripInline(prose.join(' ')).slice(0, 1800),
  }
}

function lessonFrom(file, moduleId, slug, order) {
  const md = fs.readFileSync(path.join(contentDir, file), 'utf8')
  const parsed = parseFile(md)
  return {
    id: moduleId === 'reference' ? `reference/${slug}` : `${moduleId}/${slug}`,
    moduleId,
    file,
    slug,
    order,
    ...parsed,
  }
}

const lessons = []
const modules = fs
  .readdirSync(contentDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d\d-/.test(d.name))
  .map((d) => d.name)
  .sort()

for (const moduleId of modules) {
  const files = fs
    .readdirSync(path.join(contentDir, moduleId))
    .filter((name) => name.endsWith('.md'))
    .sort((a, b) => {
      if (a === 'README.md') return -1
      if (b === 'README.md') return 1
      return a.localeCompare(b)
    })
  files.forEach((name, order) => {
    const slug = name.replace(/\.md$/, '')
    lessons.push(lessonFrom(path.posix.join(moduleId, name), moduleId, slug, order))
  })
}

ROOT_FILES.forEach(([name, slug], order) => {
  const full = path.join(contentDir, name)
  if (!fs.existsSync(full)) throw new Error(`Missing reference file ${name}`)
  lessons.push(lessonFrom(name, 'reference', slug, order))
})

const glossary = []
const glossaryPath = path.join(contentDir, 'GLOSSARY.md')
const glossarySlug = new GithubSlugger()
let letter = '#'
for (const line of fs.readFileSync(glossaryPath, 'utf8').split('\n')) {
  const section = /^##\s+([A-Z#])\s*$/.exec(line.trim())
  if (section) {
    letter = section[1]
    continue
  }
  const term = /^\*\*(.+?)\*\*\s+[—–-]\s+(.+)$/.exec(line.trim())
  if (!term) continue
  const name = term[1].trim()
  const alias = name.split('(')[0].trim()
  glossary.push({
    id: glossarySlug.slug(alias || name),
    term: name,
    alias,
    definition: term[2].trim(),
    letter,
  })
}

fs.mkdirSync(outDir, { recursive: true })
const catalog = { source: SOURCE, lessons, glossary }
fs.writeFileSync(outFile, JSON.stringify(catalog))
console.log(
  `catalog: ${lessons.length} lessons, ${modules.length} modules, ${glossary.length} glossary terms`,
)
