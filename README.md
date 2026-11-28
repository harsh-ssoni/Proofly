# Proofly — Verifiable Resume Intelligence & Job Readiness

> **Your experience. Your proof. Your next opportunity.**

Proofly helps you build a professional profile using your actual projects, skills, and experience. It analyzes job descriptions, suggests changes to your resume, and checks whether your claims are supported by real evidence. It also explains how well your profile matches a particular job.

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker Desktop (optional, for PostgreSQL database; SQLite fallback is automatic)

### One-Click Launch (Windows)
Double-click in order:
```cmd
start-backend.bat     # Starts Postgres (port 5433) and FastAPI on http://localhost:8000
start-frontend.bat    # Starts Next.js frontend on http://localhost:3000
```

### Manual Setup

1. **Database (optional):**
   ```bash
   docker compose up -d db
   ```
   *(SQLite fallback is automatic if Docker is not running.)*

2. **Backend:**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\pip install -r requirements.txt
   # one .env at the repo root serves backend + frontend
   cp ../.env.example ../.env   # add your GEMINI_API_KEY
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   * Interactive API docs: `http://localhost:8000/docs`

3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   * App URL: `http://localhost:3000`

---

## System Architecture

| Stage | Technology | Implementation | Description |
|---|---|---|---|
| **1. Ingestion** | **CrewAI Flow** + `pdfplumber` / `python-docx` / `python-pptx` / GitHub API | `backend/app/agents/crew_flows.py`, `backend/app/parsers.py` | Extracts facts with quoted spans; deterministic span gate drops any ungrounded fact. |
| **2. JD Analysis** | **CrewAI Flow** + Local Rules | `backend/app/agents/crew_flows.py`, `backend/app/agents/rules.py` | Structures JD into must-have vs. nice-to-have requirements, seniority level, and role profile. |
| **3. Matching** | **RapidFuzz** + N-gram Cosine | `backend/app/engine/matching.py` | 3-tier matcher (Exact -> Fuzzy token set -> Semantic cosine similarity). |
| **4. Tailoring & Verifier** | **Google ADK** (`LlmAgent`) | `backend/app/agents/adk_agents.py`, `backend/app/engine/verify.py` | Drafts bullets citing fact IDs only; Verifier checks numbers, tools, and seniority against cited spans. |
| **5. Coordinator Chat** | **Google ADK** (Sub-agent + Tools) | `backend/app/agents/adk_agents.py`, `backend/app/orchestrator.py` | Chat assistant for real-time tailoring adjustments, score explanations, and project inclusion toggling. |
| **6. Scoring** | Deterministic Python Math | `backend/app/engine/scoring.py` | Explainable ATS formula ($S = w_K K + w_J J + w_E E + w_Q Q + w_A A$) across 4 configurable profiles. |
| **7. Export** | `fpdf2` & `python-docx` | `backend/app/export.py` | Preflight verification gate ensures only verified, grounded bullets are exported to PDF or DOCX. |

---

## Resilience & Dual-Mode Execution

* **Dual-Engine Backend:** Every agent pipeline attempts Gemini first. If Gemini is unavailable or no API key is configured, it seamlessly falls back to deterministic rule-based engines in `app/agents/rules.py`.
* **Dual-Mode Frontend:** If the FastAPI backend is offline, the frontend falls back to bundled demo data (`frontend/lib/data.ts`) so UI interactions remain functional.
* **LLM Caching:** LLM outputs are cached by input hash in the `llm_cache` table to minimize latency on repeated queries.

---

## Evaluation Runner

Run the deterministic evaluation benchmarks (extraction recall, requirement matching, score stability, fabrication catch rate):
```bash
cd backend
python -m eval.run_eval
```
Or call `GET /api/eval` via the API.

---

## Repository Structure

```
Proofly/
├── assets/                     # Architecture diagrams and visuals
├── backend/
│   ├── app/
│   │   ├── activity.py         # Real-time execution telemetry
│   │   ├── auth.py             # User accounts, scrypt hashing, JWT tokens
│   │   ├── config.py           # Model chain configuration
│   │   ├── db.py               # SQLAlchemy 2.0 schema (User, Source, Fact, Job, LLMCache)
│   │   ├── export.py           # PDF (fpdf2) and DOCX resume generation
│   │   ├── llm.py              # Gemini client and JSON extraction
│   │   ├── main.py             # FastAPI application root & middleware
│   │   ├── orchestrator.py     # Agent bridge with fallback handling
│   │   ├── parsers.py          # Multimodal document, GitHub, zip & code folder parsers
│   │   ├── service.py          # Business logic and view transformations
│   │   ├── vocab.py            # Taxonomy and skill extraction regexes
│   │   ├── a2a/                # Agent2Agent server and client
│   │   ├── api/                # Modular REST routers (auth, sources, facts, jobs, projects, system)
│   │   ├── agents/             # Google ADK & CrewAI agent definitions
│   │   ├── core/               # Audit, guardrails, and tracing
│   │   └── engine/             # Matching, scoring, and verification engines
│   ├── eval/                   # Benchmark evaluation runner
│   └── requirements.txt
├── frontend/                   # Next.js 15 + React 19 + Tailwind v4 UI
├── .env.example                # Environment template
├── backend.Dockerfile
├── docker-compose.yml
├── frontend.Dockerfile
├── railway.json
├── start-backend.bat
└── start-frontend.bat
```
