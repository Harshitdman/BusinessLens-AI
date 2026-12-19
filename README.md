# Business Lens AI

**Your Business Data Speaks. AI Understands.**  
Turn Excel and CSV business data into Hindi, Hinglish, and English insights, profit intelligence, alerts, and actionable decisions.

## Architecture Overview
- **Frontend SPA**: React 19 + TypeScript + Tailwind CSS v4 + Recharts + SheetJS (`xlsx`) + jsPDF.
- **Deterministic Analytics Engine** (`src/engine/analyticsEngine.ts`): Computes all KPIs, P&L margins, inventory readiness, receivables aging, 9-type anomaly detection, and 0–100 Business Health Score with zero LLM-fabricated math.
- **Server-Side Gemini Proxy** (`server.ts`, `server/aiRoutes.ts`): Express server invoking `@google/genai` (`ai.interactions.create` with `gemini-4-hydrogen` and `store: false`) so `GEMINI_API_KEY` stays strictly on the server.

## Run Locally
1. Set `GEMINI_API_KEY` in environment (or AI Studio **Settings > Secrets**).
2. Install & start:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000`.

## Live Demo Steps (30-Second Walkthrough)
1. Click **Explore Live Demo** on the landing page to load *Shree Ganesh Kirana & Wholesale Mart (DEMO DATA)*.
2. Review KPIs, trends, and **Smart Alerts** (duplicate invoice `INV-1027`, negative-margin `Amul Butter 500g`, overdue udhaar, low stock, electricity expense spike).
3. Open **Ask Your AI Analyst** and click any Hindi/Hinglish starter question or tap the **Mic** icon to speak.
4. Click **Explain Like I’m 10** for simple everyday Hindi, or export Excel/PDF from **Reports & Insights**.

## Tests & AI Evaluations
- Deterministic unit tests: `npm test`
- AI evaluation suite (16 cases including Hindi, Hinglish, missing-data honesty, and prompt injection): `npx tsx tests/ai-eval.ts`

## Deploy to Google Cloud Run (`asia-south1`)
```bash
PROJECT_ID=your-project BILLING_ACCOUNT=XXXXXX-XXXXXX-XXXXXX ./infra/setup.sh
printf '%s' "$GEMINI_API_KEY" | gcloud secrets versions add gemini-api-key --data-file=-
gcloud builds submit --config cloudbuild.yaml .
```
