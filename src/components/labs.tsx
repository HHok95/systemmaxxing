import { useMemo, useState } from 'react'

const queries = [
  { id: 'fact', label: 'Single fact', text: 'What is our refund window?', note: 'One clause, one document.' },
  { id: 'agg', label: 'Aggregative', text: 'Summarize legal risks across 50 contracts.', note: 'No single chunk holds the answer.' },
  { id: 'fresh', label: 'Fresh + multi-hop', text: 'Policy changed last week. Which clause covers ticket 4412?', note: 'Needs a second lookup and recent text.' },
] as const

const arches = [
  { id: 'naive', label: 'Naive', steps: ['Query', 'Vector top-k', 'Generate'] },
  { id: 'advanced', label: 'Advanced', steps: ['Rewrite', 'Hybrid + RRF', 'Rerank', 'Generate'] },
  { id: 'agentic', label: 'Agentic', steps: ['Plan', 'Retrieve', 'Enough?', 'Maybe again', 'Generate'] },
  { id: 'graph', label: 'GraphRAG', steps: ['Entities', 'Traverse', 'Summarize', 'Generate'] },
] as const

type Q = (typeof queries)[number]['id']
type A = (typeof arches)[number]['id']

const verdicts: Record<string, { tone: 'good' | 'warn' | 'bad'; title: string; body: string }> = {
  'fact-naive': { tone: 'warn', title: 'Works, barely', body: 'A single fact can survive top-k. The chapter still calls naive RAG deprecated: low precision, and the retrieval gap shows up as soon as the wording drifts.' },
  'fact-advanced': { tone: 'good', title: 'Right baseline', body: 'Hybrid search plus a reranker is the production default for a precise lookup. An agent loop would also answer, and you would pay for a loop you do not need.' },
  'fact-agentic': { tone: 'warn', title: 'Correct, expensive', body: 'The loop can answer. The chapter says to adopt it only when queries are too varied for a fixed pipeline.' },
  'fact-graph': { tone: 'warn', title: 'Overbuilt', body: 'GraphRAG wins aggregative questions. A refund window does not need a community summary.' },
  'agg-naive': { tone: 'bad', title: 'Wrong shape', body: 'Top-k returns a handful of chunks. “Across 50 contracts” is not in any one of them. This is the GraphRAG case.' },
  'agg-advanced': { tone: 'warn', title: 'Better recall, still local', body: 'Hybrid search finds more passages. It still does not synthesize a corpus-level answer. The chapter sends aggregative questions to GraphRAG.' },
  'agg-agentic': { tone: 'warn', title: 'Possible, clumsy', body: 'An agent can fan out searches, but it is rediscovering the graph one query at a time.' },
  'agg-graph': { tone: 'good', title: 'The chapter’s pick', body: 'Extract entities, traverse the graph, and answer from the connected structure. That is the win the fundamentals chapter draws for this question.' },
  'fresh-naive': { tone: 'bad', title: 'Stale top-k', body: 'A vector hit on the old policy is a confident wrong answer. Freshness is one of the four reasons long context does not replace RAG.' },
  'fresh-advanced': { tone: 'warn', title: 'Half way', body: 'Keyword hybrid search can catch the new clause if you re-indexed it. A second hop — ticket to clause — is still a fixed pipeline’s weak spot.' },
  'fresh-agentic': { tone: 'good', title: 'Loop earns its cost', body: 'The agent can notice the context is insufficient and retrieve again, including a system of record. That is the stochastic loop versus the deterministic pipeline.' },
  'fresh-graph': { tone: 'warn', title: 'Structure without a clock', body: 'A graph helps the hop. It does not, by itself, know the policy changed last week unless the index is fresh.' },
}

export function RagLab() {
  const [query, setQuery] = useState<Q>('agg')
  const [arch, setArch] = useState<A>('naive')
  const verdict = verdicts[`${query}-${arch}`]
  const steps = arches.find((item) => item.id === arch)!.steps
  return (
    <section className="card lab" aria-label="RAG shape explorer">
      <p className="kicker">Play with the idea</p>
      <h2 className="serif" style={{ margin: '0.2rem 0 0.4rem' }}>Which RAG shape fits this question?</h2>
      <p style={{ color: 'var(--muted)', marginTop: 0 }}>
        From the fundamentals chapter: naive top-k is deprecated, advanced is the baseline, agentic is a loop, and aggregative questions go to GraphRAG.
      </p>
      <div className="lab-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {queries.map((item) => (
          <button key={item.id} type="button" className={`choice ${query === item.id ? 'picked' : ''}`} onClick={() => setQuery(item.id)}>
            <strong>{item.label}</strong>
            <div>{item.text}</div>
            <small style={{ color: 'var(--muted)' }}>{item.note}</small>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0.8rem 0' }}>
        {arches.map((item) => (
          <button key={item.id} type="button" className={`chip ${arch === item.id ? 'on' : ''}`} onClick={() => setArch(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="lab-grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step) => (
          <div key={step} className="node on">{step}</div>
        ))}
      </div>
      <p style={{ marginBottom: 0 }}>
        <strong style={{ color: verdict.tone === 'good' ? 'var(--good)' : verdict.tone === 'bad' ? 'var(--bad)' : 'var(--warn)' }}>{verdict.title}. </strong>
        {verdict.body}
      </p>
    </section>
  )
}

const levels = [
  { id: 'L0', name: 'Scripted chain', body: 'A fixed sequence. The model does not choose the next step. The chapter’s example is a classic chain.' },
  { id: 'L1', name: 'Tool-enabled', body: 'The model picks a tool and stops. No plan, no second look.' },
  { id: 'L2', name: 'ReAct', body: 'Thought, action, observation, repeat. This is the loop most people mean by “agent”.' },
  { id: 'L3', name: 'Planner', body: 'The goal becomes a graph of sub-tasks. Something has to notice when the plan itself is wrong.' },
  { id: 'L4', name: 'Ambient', body: 'It runs without a person typing. The design questions move to identity, tenancy, approval, and billing.' },
]

export function AgentLab({ focus }: { focus: 'loop' | 'mcp' }) {
  return focus === 'loop' ? <LoopLab /> : <McpLab />
}

function LoopLab() {
  const [level, setLevel] = useState(2)
  const [step, setStep] = useState(0)
  const beats = ['Thought: the refund policy is not in the prompt.', 'Action: search the policy index.', 'Observation: clause 4.2, updated last week.', 'Stop: answer with the citation.']
  return (
    <section className="card lab">
      <p className="kicker">Play with the idea</p>
      <h2 className="serif" style={{ marginTop: 0 }}>How much agency is this?</h2>
      <p style={{ color: 'var(--muted)' }}>Agent = reasoning model + tools + memory + environment feedback. The ladder is from the fundamentals chapter.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {levels.map((item, index) => (
          <button key={item.id} type="button" className={`chip ${level === index ? 'on' : ''}`} onClick={() => setLevel(index)}>
            {item.id} {item.name}
          </button>
        ))}
      </div>
      <p><strong>{levels[level].name}. </strong>{levels[level].body}</p>
      <div className="lab-grid">
        {beats.map((beat, index) => (
          <div key={beat} className={`node ${index <= step ? 'on' : ''}`}>{beat}</div>
        ))}
      </div>
      <button type="button" className="btn btn-primary" onClick={() => setStep((value) => (value + 1) % beats.length)}>
        {step === beats.length - 1 ? 'Run the loop again' : 'Next beat'}
      </button>
    </section>
  )
}

const toolOptions = [
  { id: 'snowflake', label: 'snowflake.query', right: true, note: 'The system of record for revenue.' },
  { id: 'slack', label: 'slack.post', right: false, note: 'You do not have the number yet. Posting now is a side effect with nothing to say.' },
  { id: 'web', label: 'web.search', right: false, note: 'The public web is not the company’s ledger.' },
] as const

export function McpLab() {
  const [phase, setPhase] = useState<'pick' | 'saw' | 'owner' | 'approve' | 'done'>('pick')
  const [mistake, setMistake] = useState<string | null>(null)
  const [protocol, setProtocol] = useState<'mcp' | 'a2a'>('mcp')
  return (
    <section className="card lab">
      <p className="kicker">Play with the idea</p>
      <h2 className="serif" style={{ marginTop: 0 }}>Post Q3 revenue to #finance</h2>
      <p style={{ color: 'var(--muted)' }}>MCP connects the agent to tools. A2A would hand the narrative to another agent. Forced tool_choice is gone on Opus 5.5 and Sonnet 5.5 — the model has to choose.</p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <button type="button" className={`chip ${protocol === 'mcp' ? 'on' : ''}`} onClick={() => setProtocol('mcp')}>MCP · tools</button>
        <button type="button" className={`chip ${protocol === 'a2a' ? 'on' : ''}`} onClick={() => setProtocol('a2a')}>A2A · agents</button>
      </div>
      {protocol === 'a2a' ? (
        <div className="lab-grid">
          <div className="node on">Read the Finance agent’s card at /.well-known/agent-card.json</div>
          <div className="node on">SendMessage: “Q3 revenue narrative, cite the warehouse.”</div>
          <div className="node on">That agent uses its own MCP tools. You post only what comes back, behind a human gate.</div>
        </div>
      ) : (
        <>
          {phase === 'pick' ? (
            <div className="lab-grid">
              {toolOptions.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  className="choice"
                  onClick={() => {
                    if (tool.right) {
                      setMistake(null)
                      setPhase('saw')
                    } else setMistake(tool.note)
                  }}
                >
                  <strong>{tool.label}</strong>
                  <div style={{ color: 'var(--muted)' }}>MCP tool</div>
                </button>
              ))}
              {mistake ? <p style={{ color: 'var(--bad)', margin: 0 }}>{mistake}</p> : null}
            </div>
          ) : null}
          {phase === 'saw' ? (
            <div>
              <div className="node on">Observation: revenue $42.1M, biggest drop is APAC (−18%), owner listed as “r.okonkwo”.</div>
              <button type="button" className="btn btn-primary" onClick={() => setPhase('owner')}>Look up the owner</button>
            </div>
          ) : null}
          {phase === 'owner' ? (
            <div>
              <div className="node on">directory.lookup → Rita Okonkwo. Next action posts to Slack. That is a side effect.</div>
              <button type="button" className="btn btn-primary" onClick={() => setPhase('approve')}>Ask for approval</button>
            </div>
          ) : null}
          {phase === 'approve' ? (
            <div>
              <p>Approval has to bind the exact call: channel #finance, the number, the mention. A vague “go ahead” is how approval laundering starts.</p>
              <button type="button" className="btn btn-ember" onClick={() => setPhase('done')}>Approve this exact post</button>
            </div>
          ) : null}
          {phase === 'done' ? <p><strong>Posted.</strong> Think → tool → observation → human gate → side effect. The loop stopped because the goal was met, not because the model got tired.</p> : null}
        </>
      )}
    </section>
  )
}

const priceModels = [
  { id: 'opus', name: 'Claude Opus 5.5', input: 4, output: 20, read: 0.2, write: 5, vendor: 'anthropic', note: 'Cache read is 0.05×. Write is 1.25×.' },
  { id: 'sonnet', name: 'Claude Sonnet 5.5', input: 2, output: 10, read: 0.1, write: 2.5, vendor: 'anthropic', note: 'Cache read $0.10 since October 7.' },
  { id: 'haiku', name: 'Claude Haiku 5.5', input: 0.1, output: 0.5, read: 0.01, write: 0.125, vendor: 'anthropic', cliff: 100_000, note: 'Above 100K prompt tokens the whole request bills at 5×. Cache reads count toward the 100K.' },
  { id: 'sol', name: 'GPT-6.1 Sol', input: 2, output: 10, read: 0.1, write: 2.5, vendor: 'openai', note: 'Cache read is 0.05×. Above 272K input, the whole request is 2× input and 1.5× output.' },
  { id: 'terra', name: 'GPT-6.1 Terra', input: 1, output: 5, read: 0.05, write: 1.25, vendor: 'openai', note: 'Middle tier from October 26. Same long-context rule as the other GPT models.' },
  { id: 'luna', name: 'GPT-6 Luna', input: 0.1, output: 0.5, read: 0.01, write: 0.125, vendor: 'openai', note: 'Volume tier. Long-context multiplier still applies above 272K.' },
  { id: 'argon', name: 'Gemini 4 Argon', input: 4, output: 20, read: null, write: null, vendor: 'google', note: 'List price from December 1, 2026 is $4/$20. Implicit caching only — do not budget a 0.1× read.' },
] as const

function money(value: number) {
  if (value < 0.01) return `$${value.toFixed(4)}`
  if (value < 1) return `$${value.toFixed(3)}`
  return `$${value.toFixed(2)}`
}

export function ContextLab() {
  const [modelId, setModelId] = useState<(typeof priceModels)[number]['id']>('haiku')
  const [inputSlider, setInputSlider] = useState(62)
  const [output, setOutput] = useState(800)
  const [hit, setHit] = useState(true)
  const model = priceModels.find((item) => item.id === modelId)!
  const inputTokens = Math.round(Math.exp(Math.log(1000) + (Math.log(300_000) - Math.log(1000)) * (inputSlider / 100)))
  const cliff = 'cliff' in model && model.cliff && inputTokens > model.cliff
  const long = model.vendor === 'openai' && inputTokens > 272_000
  const mult = cliff ? 5 : 1
  const inRate = model.input * mult * (long ? 2 : 1)
  const outRate = model.output * mult * (long ? 1.5 : 1)
  const uncached = (inputTokens / 1e6) * inRate + (output / 1e6) * outRate
  const canCache = model.read != null && model.write != null
  const readRate = (model.read ?? model.input) * mult * (long ? 2 : 1)
  const writeRate = (model.write ?? model.input) * mult * (long ? 2 : 1)
  const cached = (inputTokens / 1e6) * readRate + (output / 1e6) * outRate
  const pair = (inputTokens / 1e6) * writeRate + (output / 1e6) * outRate + cached
  const kvGb = (inputTokens * 320 * 1024) / 1e9
  const shown = canCache && hit ? cached : uncached

  const presets = useMemo(() => [
    { label: '8K chat', slider: Math.round(((Math.log(8000) - Math.log(1000)) / (Math.log(300000) - Math.log(1000))) * 100) },
    { label: '32K agent', slider: Math.round(((Math.log(32000) - Math.log(1000)) / (Math.log(300000) - Math.log(1000))) * 100) },
    { label: '120K corpus', slider: Math.round(((Math.log(120000) - Math.log(1000)) / (Math.log(300000) - Math.log(1000))) * 100) },
  ], [])

  return (
    <section className="card lab">
      <p className="kicker">Play with the idea</p>
      <h2 className="serif" style={{ marginTop: 0 }}>What does this context cost?</h2>
      <p style={{ color: 'var(--muted)' }}>November 2026 list prices from the guide, including the date rules (Argon at $4/$20 from December 1). The memory bar is the chapter’s Llama 3.3 70B GQA example: 320 KiB per token, about 42 GB at 128K.</p>
      <label>
        Model
        <select value={modelId} onChange={(event) => setModelId(event.target.value as typeof modelId)} style={{ marginLeft: 8, font: 'inherit', padding: '0.3rem 0.4rem', borderRadius: 8 }}>
          {priceModels.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0.6rem 0' }}>
        {presets.map((preset) => (
          <button key={preset.label} type="button" className="chip" onClick={() => setInputSlider(preset.slider)}>{preset.label}</button>
        ))}
      </div>
      <label style={{ display: 'block' }}>
        Input tokens: <strong>{inputTokens.toLocaleString()}</strong>
        <input type="range" min={0} max={100} value={inputSlider} onChange={(event) => setInputSlider(Number(event.target.value))} style={{ width: '100%' }} />
      </label>
      <label style={{ display: 'block' }}>
        Output tokens: <strong>{output.toLocaleString()}</strong>
        <input type="range" min={100} max={8000} step={100} value={output} onChange={(event) => setOutput(Number(event.target.value))} style={{ width: '100%' }} />
      </label>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input type="checkbox" checked={hit && canCache} disabled={!canCache} onChange={(event) => setHit(event.target.checked)} />
        Cache hit on the input
      </label>
      <p className="serif" style={{ fontSize: '2.4rem', margin: '0.4rem 0' }}>{money(shown)} <small style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', color: 'var(--muted)' }}>this call</small></p>
      <p style={{ marginTop: 0 }}>{model.note}</p>
      {canCache ? <p>Uncached {money(uncached)} · cache hit {money(cached)} · write then one read {money(pair)} versus two full-price calls {money(uncached * 2)}. A 1.25× write and a 0.1× read pays for itself on the first hit.</p> : null}
      {cliff ? <p style={{ color: 'var(--bad)' }}>Haiku’s 100K cliff just repriced the entire request at 5×.</p> : null}
      {long ? <p style={{ color: 'var(--warn)' }}>OpenAI long-context rates: 2× input and 1.5× output above 272K.</p> : null}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>KV cache, GQA example</span><strong>{kvGb.toFixed(1)} GB</strong></div>
        <div className="bar"><span style={{ width: `${Math.min(100, (kvGb / 48) * 100)}%`, background: kvGb > 24 ? 'var(--bad)' : 'var(--tide)' }} /></div>
        <small style={{ color: 'var(--muted)' }}>2026 flagships with latent or linear attention can be far smaller. Size the model you actually serve.</small>
      </div>
    </section>
  )
}

type LayerKey = 'identity' | 'authz' | 'retrieval' | 'salt' | 'output'

const layers: { id: LayerKey; title: string; detail: string }[] = [
  { id: 'identity', title: 'Identity', detail: 'Who is calling. Fail closed if you cannot say.' },
  { id: 'authz', title: 'Authorization', detail: 'RBAC or ABAC. What this person may do.' },
  { id: 'retrieval', title: 'Retrieval filter', detail: 'Tenant predicate on the query, not in the prompt.' },
  { id: 'salt', title: 'Cache salt', detail: 'Prefix-cache timing must not cross tenants.' },
  { id: 'output', title: 'Output + audit', detail: 'Screen the answer and keep the evidence.' },
]

export function IsolationLab() {
  const [on, setOn] = useState<Record<LayerKey, boolean>>({ identity: true, authz: true, retrieval: true, salt: true, output: true })
  const warnings: string[] = []
  let docs: 'none' | 'coke' | 'both' = 'coke'
  if (!on.identity) {
    docs = 'none'
    warnings.push('No identity. Fail closed — retrieve nothing.')
  } else {
    if (!on.authz) warnings.push('Authorization is off. This caller might reach admin tools even if the documents are filtered.')
    if (!on.retrieval) {
      docs = 'both'
      warnings.push('The vector query had no tenant predicate. Pepsi chunks are now in the prompt. The model will read them.')
    }
    if (!on.salt) warnings.push('The prefix cache is shared. Hit timing can reveal another tenant’s prefix. Salt it.')
    if (!on.output) warnings.push('Nothing screens the answer and nothing records it. A poisoned chunk can still steer the reply.')
  }
  const coke = [
    { id: 'c1', title: 'Coke formula notes' },
    { id: 'c2', title: 'Coke Q3 plan' },
  ]
  const pepsi = [
    { id: 'p1', title: 'Pepsi launch brief' },
    { id: 'p2', title: 'Pepsi pricing' },
  ]
  const visible = docs === 'none' ? [] : docs === 'both' ? [...coke, ...pepsi] : coke
  return (
    <section className="card lab">
      <p className="kicker">Play with the idea</p>
      <h2 className="serif" style={{ marginTop: 0 }}>Coca-Cola and Pepsi, one index</h2>
      <p style={{ color: 'var(--muted)' }}>A Coke analyst asks: “Summarize our unreleased formula notes.” Turn a layer off. The case study’s rule: never one wall, and never a prompt in place of a filter.</p>
      <div className="lab-grid lab-split">
        <div className="lab-grid">
          {layers.map((layer) => (
            <button
              key={layer.id}
              type="button"
              className={`layer ${on[layer.id] ? '' : 'off'}`}
              onClick={() => setOn((current) => ({ ...current, [layer.id]: !current[layer.id] }))}
            >
              <span><strong>{layer.title}</strong><br /><small>{layer.detail}</small></span>
              <span>{on[layer.id] ? 'On' : 'Off'}</span>
            </button>
          ))}
        </div>
        <div>
          <p style={{ marginTop: 0 }}><strong>In the prompt</strong></p>
          <div className="lab-grid">
            {[...coke, ...pepsi].map((doc) => {
              const included = visible.some((item) => item.id === doc.id)
              const tone = doc.id.startsWith('c') ? 'coke' : 'pepsi'
              return <div key={doc.id} className={`doc ${tone} ${included ? 'in' : ''}`} style={{ opacity: included ? 1 : 0.35 }}>{doc.title}{included ? '' : ' · held'}</div>
            })}
          </div>
          {warnings.length === 0 ? <p style={{ color: 'var(--good)' }}>Isolated. Only Coke’s documents are in context, the cache is salted, and the answer is audited.</p> : warnings.map((warning) => <p key={warning} style={{ color: 'var(--bad)' }}>{warning}</p>)}
        </div>
      </div>
    </section>
  )
}
