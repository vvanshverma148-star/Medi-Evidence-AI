# MediEvidence AI

**A RAG-based medical research assistant that gives citation-backed answers — never unsourced claims.**

Large language models hallucinate. In most domains that's annoying; in medicine it's dangerous. MediEvidence AI is my attempt at solving that: every answer it gives is grounded in retrieved documents from trusted medical sources, with citations you can click and verify.

## What it does

- **Ask medical research questions** and get answers backed by real citations, not model memory
- **Upload research PDFs** and query them directly — the app chunks, embeds, and retrieves from your own documents
- **Drug safety lookups** via openFDA drug labels, DailyMed, and RxNorm
- **PubMed integration** for retrieving peer-reviewed literature
- **Clean chat interface** that shows exactly which source each claim came from

## How it works (RAG pipeline)

1. **Ingest** — documents (PubMed abstracts, uploaded PDFs, drug labels) are chunked and embedded into a vector store
2. **Retrieve** — a user question is embedded and matched against stored chunks to find the most relevant evidence
3. **Generate** — the LLM answers *only* from the retrieved context, and each statement is linked back to its source
4. **Cite** — the UI renders inline citations so users can verify every claim

This means the model can say "I don't have evidence for that" instead of making something up.

## Data sources

| Source | Used for |
|---|---|
| PubMed | Peer-reviewed research papers and abstracts |
| Uploaded PDFs | User's own research documents |
| openFDA | Official drug label data |
| DailyMed | Medication package inserts |
| RxNorm | Standardized drug naming and relationships |

## Tech stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **AI:** Retrieval-Augmented Generation (embeddings + vector search + LLM)
- **APIs:** PubMed E-utilities, openFDA, DailyMed, RxNorm

## Running locally

```bash
git clone https://github.com/vvanshverma148-star/Medi-Evidence-AI.git
cd Medi-Evidence-AI
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

You'll need to set the required API keys in a `.env.local` file (see `.env.example`).

## Disclaimer

MediEvidence AI is a research and educational tool. It is **not** a substitute for professional medical advice, diagnosis, or treatment.

---

Built by [Vansh Verma](https://github.com/vvanshverma148-star)
