import catalogJson from '../generated/catalog.json' with { type: 'json' }
import type { Catalog, LessonMeta, PathId, StageId } from './types.ts'

export const catalog = catalogJson as Catalog

export const SOURCE = catalog.source

export type ModuleInfo = {
  id: string
  title: string
  blurb: string
  stage: StageId
}

export const modules: ModuleInfo[] = [
  {
    id: '01-foundations',
    title: 'Foundations',
    blurb: 'Tokens, attention, transformers, embeddings, and why prefill and decode behave differently.',
    stage: 'foundations',
  },
  {
    id: '02-model-landscape',
    title: 'Model landscape',
    blurb: 'November 2026 model families, prices, and how to pick without worshipping a leaderboard.',
    stage: 'foundations',
  },
  {
    id: '03-training-and-adaptation',
    title: 'Training and adaptation',
    blurb: 'SFT, LoRA, DPO, distillation, quantization, and RLVR for reasoning models.',
    stage: 'foundations',
  },
  {
    id: '05-prompting-and-context',
    title: 'Prompting and context',
    blurb: 'Context engineering, structured output, DSPy, and prompt-injection defense.',
    stage: 'build',
  },
  {
    id: '06-retrieval-systems',
    title: 'Retrieval systems',
    blurb: 'From naive RAG to hybrid search, rerank, GraphRAG, ColBERT, and production scale.',
    stage: 'build',
  },
  {
    id: '10-document-processing',
    title: 'Document processing',
    blurb: 'Classic OCR, parsing VLMs, and frontier vision models — and what a page should cost.',
    stage: 'build',
  },
  {
    id: '07-agentic-systems',
    title: 'Agentic systems',
    blurb: 'Agency levels, MCP and A2A, loops, memory, human gates, and durable execution.',
    stage: 'build',
  },
  {
    id: '17-tool-use-and-computer-agents',
    title: 'Tool use and computer agents',
    blurb: 'Structured tools versus pixels: computer use, sandboxes, and the safety bar around them.',
    stage: 'build',
  },
  {
    id: '18-voice-and-audio-agents',
    title: 'Voice and audio',
    blurb: 'Cascade pipelines, speech-to-speech, and full-duplex front ends — timing is the product.',
    stage: 'build',
  },
  {
    id: '19-multimodal-generation',
    title: 'Multimodal generation',
    blurb: 'Image, video, and audio as a job pipeline: adapters, provenance, and evals you can repeat.',
    stage: 'build',
  },
  {
    id: '04-inference-optimization',
    title: 'Inference optimization',
    blurb: 'KV cache, prompt caching, speculative decoding, PagedAttention, and on-device serving.',
    stage: 'operate',
  },
  {
    id: '08-memory-and-state',
    title: 'Memory and state',
    blurb: 'Working, episodic, and semantic memory — plus files, Mem0, and semantic caching.',
    stage: 'operate',
  },
  {
    id: '09-frameworks-and-tools',
    title: 'Frameworks and tools',
    blurb: 'LangGraph, DSPy, LlamaIndex, and how to learn primitives when the framework churns.',
    stage: 'operate',
  },
  {
    id: '11-infrastructure-and-mlops',
    title: 'Infrastructure and MLOps',
    blurb: 'Gateways, routing, FinOps, and the GPU reality under a production model.',
    stage: 'operate',
  },
  {
    id: '12-security-and-access',
    title: 'Security and access',
    blurb: 'Prompt injection, tenant isolation, and credentials that are not a shared API key.',
    stage: 'govern',
  },
  {
    id: '13-reliability-and-safety',
    title: 'Reliability and safety',
    blurb: 'Guardrails, ensembles, failure patterns, and governance that ships as evidence.',
    stage: 'govern',
  },
  {
    id: '14-evaluation-and-observability',
    title: 'Evaluation and observability',
    blurb: 'Judges, RAG metrics, traces, and how to read a benchmark without being fooled.',
    stage: 'govern',
  },
  {
    id: '15-ai-design-patterns',
    title: 'Design patterns',
    blurb: 'Patterns worth copying, and anti-patterns — starting with the god prompt.',
    stage: 'apply',
  },
  {
    id: '16-case-studies',
    title: 'Case studies',
    blurb: 'Staff-interview architectures: multi-tenant SaaS, eval-gated CI, MCP knowledge agents.',
    stage: 'apply',
  },
  {
    id: '00-interview-prep',
    title: 'Interview prep',
    blurb: 'SPIDER, STAR-L, a 193-question bank, ten whiteboards, and the 2026 job market.',
    stage: 'apply',
  },
]

export const stages: { id: StageId; label: string; kicker: string }[] = [
  { id: 'foundations', label: 'Foundations', kicker: 'How the model actually works' },
  { id: 'build', label: 'Build', kicker: 'Prompts, retrieval, agents' },
  { id: 'operate', label: 'Operate', kicker: 'Cost, memory, serving' },
  { id: 'govern', label: 'Govern', kicker: 'Safety, access, evals' },
  { id: 'apply', label: 'Apply', kicker: 'Patterns, cases, interviews' },
]

export const paths: {
  id: PathId
  title: string
  blurb: string
  modules: string[] | null
  references?: string[]
}[] = [
  {
    id: 'full',
    title: 'Full curriculum',
    blurb: 'All 20 modules, in lifecycle order. The long path that actually sticks.',
    modules: null,
  },
  {
    id: 'interview',
    title: 'Interview prep fast track',
    blurb: 'Frameworks, the question bank, models, RAG, agents, evals, and patterns.',
    modules: [
      '00-interview-prep',
      '01-foundations',
      '02-model-landscape',
      '06-retrieval-systems',
      '07-agentic-systems',
      '14-evaluation-and-observability',
      '15-ai-design-patterns',
    ],
  },
  {
    id: 'rag',
    title: 'Production RAG',
    blurb: 'Chunking through hybrid search, rerank, permissions, and the enterprise cases.',
    modules: [
      '01-foundations',
      '05-prompting-and-context',
      '06-retrieval-systems',
      '10-document-processing',
      '12-security-and-access',
      '14-evaluation-and-observability',
      '16-case-studies',
    ],
  },
  {
    id: 'agents',
    title: 'AI agents & MCP',
    blurb: 'Loops, tool protocols, memory, computer use, and voice.',
    modules: [
      '05-prompting-and-context',
      '07-agentic-systems',
      '08-memory-and-state',
      '09-frameworks-and-tools',
      '17-tool-use-and-computer-agents',
      '18-voice-and-audio-agents',
    ],
  },
  {
    id: 'evals',
    title: 'AI evals & safety',
    blurb: 'Judges, guardrails, governance, injection defense, and both eval deep dives.',
    modules: [
      '03-training-and-adaptation',
      '05-prompting-and-context',
      '12-security-and-access',
      '13-reliability-and-safety',
      '14-evaluation-and-observability',
    ],
    references: ['evals-phoenix', 'evals-langwatch'],
  },
]

const moduleMap = new Map(modules.map((mod) => [mod.id, mod]))
const lessonMap = new Map(catalog.lessons.map((lesson) => [lesson.id, lesson]))
const fileMap = new Map(catalog.lessons.map((lesson) => [lesson.file, lesson]))

export function getModule(id: string) {
  return moduleMap.get(id)
}

export function getLesson(id: string) {
  return lessonMap.get(id)
}

export function lessonByFile(file: string) {
  return fileMap.get(file)
}

export function moduleLessons(moduleId: string): LessonMeta[] {
  return catalog.lessons
    .filter((lesson) => lesson.moduleId === moduleId)
    .sort((a, b) => a.order - b.order)
}

export function lessonsForPath(pathId: PathId): LessonMeta[] {
  const path = paths.find((item) => item.id === pathId) ?? paths[0]
  const allowed = path.modules ? new Set(path.modules) : null
  return catalog.lessons.filter((lesson) => {
    if (lesson.moduleId === 'reference') return false
    return !allowed || allowed.has(lesson.moduleId)
  })
}

export function modulesForPath(pathId: PathId): ModuleInfo[] {
  const path = paths.find((item) => item.id === pathId) ?? paths[0]
  if (!path.modules) return modules
  const allowed = new Set(path.modules)
  return modules.filter((mod) => allowed.has(mod.id))
}

export function lessonRoute(lesson: Pick<LessonMeta, 'moduleId' | 'slug'>) {
  if (lesson.moduleId === 'reference') return `/reference/${lesson.slug}`
  return `/learn/${lesson.moduleId}/${lesson.slug}`
}

export function moduleRoute(moduleId: string) {
  return `/learn/${moduleId}`
}

export const referenceLessons = catalog.lessons
  .filter((lesson) => lesson.moduleId === 'reference')
  .sort((a, b) => a.order - b.order)

export const moduleLessonCount = catalog.lessons.filter((lesson) => lesson.moduleId !== 'reference').length

export function neighbors(lessonId: string): { prev?: LessonMeta; next?: LessonMeta } {
  const lesson = lessonMap.get(lessonId)
  if (!lesson || lesson.moduleId === 'reference') return {}
  const list = moduleLessons(lesson.moduleId)
  const index = list.findIndex((item) => item.id === lessonId)
  return { prev: list[index - 1], next: list[index + 1] }
}
