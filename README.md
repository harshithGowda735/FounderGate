# FounderGate

FounderGate pressure-tests a startup assumption against public buyer conversations before a founder commits to the next action. The live flow fetches public documents, asks a configured language model to extract adversarial evidence, verifies every quote as an exact substring of its own source, and keeps the human in charge of triage and the checkpoint.

## Setup

Requirements: Node.js 20+, npm, and optionally Ollama for a local model.

```bash
git clone https://github.com/harshithGowda735/FounderGate.git
cd FounderGate
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Never commit `.env`, `.env.local`, or provider keys. The repository ignores `.env*` and explicitly allows only `.env.example` to be tracked.

Run checks with:

```bash
npm run lint
npm test
npx tsc --noEmit
npm run build
```


All providers are called server-side. Groq and Gemini usage limits vary by account or project; Ollama is local and has no hosted free-tier claim.

## Architecture

```mermaid
flowchart LR
  A[Founder intake] --> B[/api/audit NDJSON]
  B --> C[Query planner]
  C --> D[HN + Stack Exchange]
  D --> E{Under 5 documents?}
  E -- yes --> F[One widened HN + Stack Exchange round]
  E -- no --> G[Skeptic extractor]
  F --> G
  G --> H[Exact quote verifier]
  H --> I[Signed evidence + transparency ledger]
  I --> J[Human triage]
  J --> K[/api/checkpoint]
  K --> L[Server re-check + Bias Mirror]
  L --> M[Grounded receipt exports]
```

## LedgerLoop walkthrough

1. Choose `Sample audit: LedgerLoop` to load the sample intake text. The resulting run still uses live public sources; it does not inject sample evidence.
2. Run the scan and watch source statuses finish in the live pipeline.
3. If fewer than five unique documents return, FounderGate performs one shorter widened round and says so.
4. Review verified quotes. “Verified” means the wording exists in the captured source, not that the claim is true.
5. Triage each card, complete the falsification test, choose a decision, and satisfy Bias Mirror if it triggers.
6. Unlock the receipt and export Markdown or JSON, or print it.
