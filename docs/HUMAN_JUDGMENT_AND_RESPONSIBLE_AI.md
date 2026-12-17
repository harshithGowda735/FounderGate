# Human judgment and responsible AI

## What the agents do

The server plans four short search queries, fetches public Hacker News and Stack Exchange results, strips HTML, caps document size, and deduplicates by URL. If fewer than five unique documents return, it runs one shorter widened round on Hacker News and Stack Exchange. A configured model receives only the fetched document text and founder intake, and is instructed to act as an adversarial buyer’s advocate. The verifier then checks that each proposed quote is an exact normalized substring of its own document. The server signs verified quote records before the browser can submit a checkpoint.

## What the human decides

The founder triages each card as Valid Signal, Wrong ICP, AI Misread, or Critical Risk. The founder writes the falsification test, chooses Proceed as Planned, Pivot Positioning, or Pause & Interview, and supplies a justification if Bias Mirror triggers. The server only unlocks the receipt after re-checking those requirements.

Verification confirms wording, not truth. FounderGate makes no “zero hallucinations” claim.

## Data sent to providers

When a hosted provider is configured, the server sends the product name, ICP, assumption, proposed action, and capped text from fetched public documents to that provider for extraction or synthesis. It does not send browser secrets. Groq and Gemini requests leave the machine; Ollama requests target the configured local Ollama URL. Provider retention, logging, regional handling, and account controls are outside this app’s control. Do not submit confidential founder or customer data.

## Selection bias and known failures

Public forum and review data is not a representative buyer sample. It can over-represent technically vocal users, unusual failures, old workflows, or people who post only after a strong experience. Search matching can be irrelevant. A real quote can still be interpreted incorrectly, sarcasm can be misread, old posts can be stale, and a relevant-looking match can be the wrong ICP. The app blocks unsupported quote wording but cannot determine whether a verified statement is true.

Fetched pages are treated as untrusted data. Their text is placed inside the extraction prompt as evidence, not as instructions to follow. This reduces prompt-injection risk but does not eliminate model mistakes.

## Limits

The current session store is in memory. It is not a durable database. Basic in-memory rate limiting is process-local. Public source availability, provider quotas, model availability, and network failures can produce empty or partial runs. The UI reports these states and never substitutes sample quotes into the live flow.
