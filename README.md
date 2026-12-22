# MediEvidence AI

**An educational prototype for exploring medical research with an AI chat interface and document summaries.**

Built as an IBM SkillsBuild capstone, MediEvidence AI explores how language models might support research. This implementation sends prompts to an external language model; it is not a verified retrieval-augmented generation (RAG) system.

## What is implemented

- **Research chat:** the server sends questions to Groq and asks the model to include references. These references are model-generated, not independently retrieved or verified.
- **Document summaries:** the main chat supports PDF and DOCX uploads, extracts text, and sends up to the first 8,000 characters to Groq. Summaries may omit later content; this is not document-wide retrieval or question answering.
- **Research-focused interface:** the home page provides chat, document-upload, and medication-question modes. The medication mode uses general AI chat, not a validated drug-interaction service.

## Roadmap (not implemented)

- Retrieval from PubMed, ClinicalTrials.gov, openFDA, DailyMed, and RxNorm.
- Document chunking, embeddings, vector search, and source-linked answers.
- Reliable citation validation and a dedicated drug-safety backend.

The separate Document Intelligence and Drug Safety Checker pages are incomplete prototypes. Source badges in the current UI do not establish that an external data source is connected. The source-status endpoint reports PubMed, ClinicalTrials.gov, and openFDA as disconnected.

## Tech stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Server:** Next.js API routes, Groq SDK
- **Document extraction:** pdf-parse and Mammoth

## Running locally

Use Node.js 20.9 or newer and npm.

```bash
git clone https://github.com/vvanshverma148-star/Medi-Evidence-AI.git
cd Medi-Evidence-AI
npm ci
cp .env.example .env.local
```

Open `.env.local` and set `GROQ_API_KEY` using a key from the [Groq console](https://console.groq.com/keys). The server-only key is required for chat and document summaries. Never commit `.env.local` or paste a real key into `.env.example`.

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). On Windows Command Prompt, use `copy .env.example .env.local` instead of `cp`.

## Disclaimer

MediEvidence AI is for research and education only. Generated answers, citations, and medication information may be incorrect, incomplete, or fabricated. Verify against original sources. It is **not** a substitute for professional medical advice, diagnosis, or treatment; do not use it for clinical or medication decisions.

Chat prompts and extracted document text are sent to Groq, an external AI service. Do not upload confidential documents, identifiable patient information, or other sensitive data.

---

Built by [Vansh Verma](https://github.com/vvanshverma148-star)
