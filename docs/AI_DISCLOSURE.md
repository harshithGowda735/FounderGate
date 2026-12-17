# AI disclosure

This document describes the configured adapter and the measured audit run in this repository. Provider limits are account- or project-dependent and are not verified by the app.

| Provider | Default model | Role | Licence type | Plan | Measured calls | Measured input tokens | Measured output tokens |
|---|---|---|---|---|---:|---:|---:|
| Groq | `openai/gpt-oss-120b` | Skeptic extraction and receipt synthesis | open-weight model hosted by provider | not measured | not tested | not tested | not tested |
| Gemini | `gemini-3.5-flash-lite` | Skeptic extraction and receipt synthesis | proprietary | not measured | not tested | not tested | not tested |
| Ollama | `gemma3` | Skeptic extraction and receipt synthesis | open-weight local model | local | not tested | not tested | not tested |

The live LedgerLoop run on 2026-12-17 returned no documents after the initial and widened source rounds, so no LLM request was made. Measured API calls: `0`; measured input/output tokens: `0` because the model stage was not reached. Source counts were Hacker News `0`, Stack Exchange `0`, and DuckDuckGo `0` (disabled).

The app reports provider-returned usage fields when a provider call occurs. It does not estimate token counts. Duration is measured by the server process. If a provider plan is shown, it is the value configured in `LLM_PLAN`, not a verified billing status.

## Coding tools used

- OpenAI Codex for implementation, tests, local verification, and documentation.
- Next.js, TypeScript, ESLint, Framer Motion, and Zod as project dependencies.

Please confirm whether this list should include any other AI coding tools used during the project.
