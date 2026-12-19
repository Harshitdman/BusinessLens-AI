# Business Lens AI — Google Project Submission Pack

> **Tagline:** *Your Business Data Speaks. AI Understands.* — Turn Business Data Into Business Decisions.

---

## 1. Basic Project Details (Copy-Paste Ready)

- **Project Name:** Business Lens AI
- **One-Line Pitch:** An AI-powered business analyst for Indian MSMEs that turns raw Excel/CSV billing sheets into deterministic financial dashboards, anomaly alerts, and Hindi, Hinglish, or English voice-driven decisions.
- **Category / Track:** AI / Generative AI · Small Business & MSME Productivity · Google Cloud & Gemini
- **Live App URL (Shared Preview):** `https://ais-pre-dlm6nf2cbkglja5x5m3bqv-1016288848467.asia-northeast1.run.app`
- **Target Users:** Indian kirana stores, retailers, wholesalers, distributors, and small manufacturers (63M+ Indian MSMEs).

---

## 2. Problem Statement

Millions of Indian small businesses track daily sales, purchases, stock, expenses, and customer credit (*udhaar*) inside Excel spreadsheets, CSV exports, and local billing tools (Tally, Vyapar, Marg). However, most business owners lack technical or financial analysts to interpret these sheets. As a result, they miss silent profit leaks—items sold below rising supplier cost, duplicate bills, overdue customer payments, sudden utility/transport expense spikes, and stockouts on fast-moving staples.

---

## 3. Our Solution: Business Lens AI

Business Lens AI bridges the gap between raw spreadsheets and confident business decisions with a strict separation between **deterministic math** and **Gemini AI reasoning**:

1. **Zero-Friction Spreadsheet Intelligence (`.xlsx`, `.xls`, `.csv`)**:
   - Auto-detects Indian billing columns (dates, invoices, purchase price, selling price, revenue, customers, *udhaar*/due amounts, stock, expenses) and supports manual mapping across multiple datasets without altering original files.
2. **Conversational & Voice AI Analyst (Hindi, Hinglish & English)**:
   - Powered by **Google Gemini (`gemini-4-hydrogen`)** via the server-side `@google/genai` Interactions API (`store: false`).
   - Owners can type or tap the **Microphone** to speak in Hindi/Hinglish/English and listen via Text-to-Speech.
   - **Explain Like I’m 10**: One-click button that translates complex financial reports or alerts into warm, jargon-free everyday Hindi.
3. **100% Deterministic Calculations (Zero Hallucinated Numbers)**:
   - All KPIs (Revenue, COGS, Gross Profit, Net Profit, Outstanding Payments), P&L breakdowns, and trends are calculated deterministically in TypeScript. Missing columns (e.g., missing expense sheets) are never guessed or fabricated.
4. **0–100 AI Business Health Score**:
   - Evaluates Financial, Sales, Inventory, and Payment health independently, explicitly labeling partial estimates and missing data.
5. **9-Type Smart Problem Detection Engine**:
   - Automatically flags duplicate invoices, negative-margin SKUs/batches, selling-price outliers, month-over-month expense spikes, low stock, slow-moving inventory, overdue *udhaar*, sudden daily sales drops, and data-entry errors—each with a 4-part breakdown (*What happened? Why is it important? Supporting data? What should the owner do next?*).
6. **AI Business Advisor ("What Should I Do Next?") & 7 Exportable Reports**:
   - Generates structured `Critical`, `Important`, and `Growth Opportunity` action plans plus downloadable **Excel (`.xlsx`)** and **PDF (`.pdf`)** reports across 7 templates.

---

## 4. Google Technologies & Architecture

- **AI Engine:** `@google/genai` TypeScript SDK using `ai.interactions.create` (`model: "gemini-4-hydrogen"`, `store: false`, structured JSON `response_format` for the AI Business Advisor).
- **Frontend:** React 19, TypeScript, Tailwind CSS v4 (Light & Dark themes), Recharts, SheetJS (`xlsx`), jsPDF.
- **Backend & Security:** Express (`server.ts`) server-side proxy keeping `GEMINI_API_KEY` strictly off the browser, with input validation and prompt-injection isolation (`<untrusted_user_query>` / `<verified_business_metrics>` boundaries).
- **Google Cloud Deployment (`infra/setup.sh`, `Dockerfile`, `cloudbuild.yaml`):**
  - **Cloud Run** (`asia-south1`, `min-instances=0`, `512Mi`) for scale-to-zero hosting inside a **$5/month budget cap**.
  - **Secret Manager** for `GEMINI_API_KEY`, least-privilege service account (`vyaparlens-runner`), **Artifact Registry**, **Cloud Build**, and **50%/90%/100% Budget Alerts**.

---

## 5. 2-Minute Judge Demo Script

1. **Landing & 30-Second Live Demo (0:00–0:30):**
   - Open the app and click **Explore Live Demo** to load *Shree Ganesh Kirana & Wholesale Mart (DEMO DATA)*.
   - Show the **Overview Dashboard**: Revenue (`₹3,25,501`), Gross Profit (`₹51,717` / `15.9%`), Pending *Udhaar* (`₹53,932`), and interactive Daily/Category charts.
2. **Smart Problem Detection & Business Health (0:30–1:00):**
   - Open **Smart Alerts** to show automatically detected anomalies: duplicate invoice `INV-1027`, loss-making batches of `Amul Butter 500g`, overdue customer *udhaar* (`Sharma Provision Store`), low-stock `Tata Salt 1kg`, and December electricity expense spike.
   - Open **Business Health Score** to inspect the 0–100 gauge and transparent sub-scores.
3. **Hindi / Hinglish Voice AI & "Explain Like I'm 10" (1:00–1:40):**
   - Open **Ask Your AI Analyst**, click `"Mere business ka profit kitna hai?"` or tap the **Mic** icon to ask in Hindi/Hinglish.
   - Click **Explain Like I’m 10** on the response to show simple everyday Hindi output, and click **Listen** for audio playback.
4. **Action Plan & Reports (1:40–2:00):**
   - Open **AI Business Advisor** (`Critical`, `Important`, `Growth Opportunity`), then export a PDF/Excel report from **Reports & Insights** (or upload `sample_business_data.csv` in **Upload Business Data**).

---

## 6. Verification & Quality Benchmarks

- **Deterministic Analytics Unit Tests (`npm test`):** `4/4` passing (demo KPIs & anomaly detection, missing-data honesty without fabricated profit/health scores, dirty input detection, empty dataset safety).
- **Gemini AI Evaluation Suite (`tests/ai-eval.ts`):** `16/16` passing across Hindi, Hinglish, and English business Q&A, missing-expense honesty, and Hindi/English prompt-injection resistance.
- **TypeScript & Production Build:** `tsc --noEmit` and Vite + esbuild production bundle verified cleanly.
