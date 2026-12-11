import GithubSlugger from 'github-slugger'

export type ParsedHeading = { depth: number; text: string; id: string }

export type ParsedSection = {
  title: string
  id: string
  markdown: string
  headings: ParsedHeading[]
  words: number
  minutes: number
  preview: string
  deep: boolean
  initiallyOpen: boolean
}

export type ParsedLesson = {
  title: string
  intro: string
  introHeadings: ParsedHeading[]
  takeaways: string[]
  sections: ParsedSection[]
}

function fenceMarker(line: string): '`' | '~' | null {
  const match = /^( {0,3})(`{3,}|~{3,})/.exec(line)
  if (!match) return null
  return match[2][0] as '`' | '~'
}

function headingSource(raw: string) {
  return raw
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+#+\s*$/, '')
    .trim()
}

function headingLabel(raw: string) {
  return headingSource(raw)
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function wordCount(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

function previewOf(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180)
}

export function parseLesson(md: string): ParsedLesson {
  const lines = md.split('\n')
  let fence: '`' | '~' | null = null
  const slugger = new GithubSlugger()
  type Block = { heading: string | null; id: string; lines: string[]; headings: ParsedHeading[] }
  const blocks: Block[] = [{ heading: null, id: '', lines: [], headings: [] }]
  let title = ''

  for (const line of lines) {
    const marker = fenceMarker(line)
    if (marker) {
      if (!fence) fence = marker
      else if (marker === fence) fence = null
      blocks[blocks.length - 1].lines.push(line)
      continue
    }
    if (!fence) {
      const h1 = /^#\s+(.+)$/.exec(line)
      if (h1 && !title) {
        title = headingLabel(h1[1])
        slugger.slug(headingSource(h1[1]))
        continue
      }
      const heading = /^(#{2,6})\s+(.+)$/.exec(line)
      if (heading) {
        const depth = heading[1].length
        const id = slugger.slug(headingSource(heading[2]))
        const text = headingLabel(heading[2])
        if (depth === 2) {
          blocks.push({ heading: text, id, lines: [], headings: [] })
          continue
        }
        blocks[blocks.length - 1].headings.push({ depth, text, id })
        blocks[blocks.length - 1].lines.push(line)
        continue
      }
    }
    blocks[blocks.length - 1].lines.push(line)
  }

  const sectionCount = blocks.length - 1
  const sections = blocks.slice(1).map((block, index) => {
    const markdown = block.lines.join('\n').trim()
    const titleText = block.heading || 'Section'
    const words = wordCount(`${titleText}\n${markdown}`)
    const lower = titleText.toLowerCase()
    const reference = /reference|appendix|further reading/.test(lower)
    const takeaway = /^key takeaways/.test(lower)
    const deep = words > 560 || reference
    let initiallyOpen = index < 2
    if (takeaway || reference) initiallyOpen = false
    else if (/^interview questions/.test(lower)) initiallyOpen = words < 800
    else if (words > 700) initiallyOpen = false
    else if (sectionCount > 8 && index > 2) initiallyOpen = false
    return {
      title: titleText,
      id: block.id,
      markdown,
      headings: block.headings,
      words,
      minutes: Math.max(1, Math.round(words / 220)),
      preview: previewOf(markdown),
      deep,
      initiallyOpen,
    }
  })

  const takeaways = sections
    .filter((section) => /^key takeaways/i.test(section.title))
    .flatMap((section) =>
      section.markdown
        .split('\n')
        .filter((line) => /^(\s*[-*]|\s*\d+\.)\s+/.test(line))
        .map((line) =>
          line
            .replace(/^(\s*[-*]|\s*\d+\.)\s+/, '')
            .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
            .replace(/[*_`]/g, '')
            .trim(),
        ),
    )
    .filter(Boolean)
    .slice(0, 5)

  return {
    title,
    intro: blocks[0].lines.join('\n').trim(),
    introHeadings: blocks[0].headings,
    takeaways,
    sections,
  }
}
