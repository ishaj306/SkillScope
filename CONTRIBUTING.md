# Contributing to SkillScope

Thanks for your interest! SkillScope is a data-analysis product, so contributions
that improve the **data, analysis and transparency** are especially valued.

## Workflow

```
Fork → Clone → Install → Create branch → Make change → Run tests → Run lint → Submit PR
```

```bash
git clone https://github.com/your-username/skillscope.git
cd skillscope
npm install
git checkout -b feature/my-change

# make your change, then:
npm run lint
npm run typecheck
npm test
npm run build
```

Open a pull request against `main` using the PR template. CI must pass.

## Where to add things

| You want to add… | Edit… |
| --- | --- |
| **A new skill or alias** | `lib/skills/skills.data.json` (shared by the app and importers), then `npm run data:generate`. |
| **A new role** | `lib/skills/roles.ts` (add a slug, description, core/supporting skills). |
| **A new location** | `lib/data/locations.ts`. |
| **An analysis function** | `lib/analysis/*.ts` — keep it pure (`JobPosting[]` in, plain data out) and add a test in `tests/`. |
| **A visualization** | `components/charts/*.tsx` — every chart must answer a stated question; make it responsive and theme-aware. |
| **A test** | `tests/*.test.ts` (Vitest). |

## Principles

- **Every number traces to the data.** No hardcoded stats, no fabricated figures. If you add demo data, label it clearly.
- **Describe, don't claim causation.** Use *appears with*, *associated with*, *increased* — never *causes* or *guarantees*.
- **Keep analysis pure.** Analysis functions must not depend on React/Next so they stay unit-testable.
- **No LLM in the scoring path.** The match score must remain deterministic and documented.
- **Accessibility & responsiveness** are requirements, not extras.

## Code style

- TypeScript strict mode; avoid `any`.
- Prefer Server Components; add `"use client"` only when interactivity requires it.
- Run `npm run lint` and `npm run typecheck` before pushing.

## Commit messages

Short, imperative summaries (e.g. `add FastAPI to taxonomy`, `fix trend bucket for single-period data`). Group related changes.
