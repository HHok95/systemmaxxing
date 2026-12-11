# AI Engineering Studio

An interactive course for the MIT-licensed [AI System Design Guide](https://github.com/ombharatiya/ai-system-design-guide) by Om Bharatiya. The markdown is vendored in `content/` at commit `10bdeb25` and bundled into a static site. There is no backend and no database. Progress, quiz scores, streak, and XP live in `localStorage`.

## What you can do

- Walk the 20 modules in the guide’s lifecycle: Foundations, Build, Operate, Govern, Apply.
- Filter the map to Interview Prep, Production RAG, AI Agents & MCP, AI Evals & Safety, or the full curriculum.
- Read a chapter as sections, with a short summary, key takeaways, collapsible deep dives, copyable code, and Mermaid diagrams you can expand, pan, and zoom.
- Play the built-in labs: RAG shape picker, agent loop and MCP tool call, context-window and KV-cache cost, and multi-tenant isolation.
- Search lessons and glossary terms with `Cmd+K` / `Ctrl+K`, and open a glossary term from a lesson.
- Take a 6-question quiz at the end of every module, retry only the ones you missed, or mix modules in the Quiz Arena.

## Run it

```bash
npm install
npm run dev
```

The dev server rebuilds `src/generated/catalog.json` first. Open the URL Vite prints.

Production:

```bash
npm run build
npm run preview
```

`npm run build` typechecks, regenerates the catalog, and writes a static site to `dist/`. Host that folder on any static host. Client-side routes need a fallback to `index.html`. `vercel.json` and `public/_redirects` already do that for Vercel and Netlify.

## How content is organized

`scripts/build-catalog.mjs` reads every markdown file under `content/`:

- Numbered folders `00-interview-prep` through `19-multimodal-generation` become modules. `README.md` is the first lesson in each.
- Root references become the library: overview, glossary, patterns, courses, transition guide, research radar, and the two evals deep dives.

The catalog stores titles, summaries, takeaways, headings, read time, and a short search excerpt. Lesson bodies stay as markdown and load when you open the page. Quizzes live in `src/data/quizzes.ts`: 120 questions, six per module, each module covering a concept, a tradeoff, and a scenario grounded in that module.

## Attribution

Curriculum text © 2026 Om Bharatiya, MIT License. See `content/LICENSE` and `NOTICE`. The studio interface is separate and is also MIT; see `LICENSE`.
