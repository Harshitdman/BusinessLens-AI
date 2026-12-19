# Architectural Decisions & Trade-Offs

1. **Web App with Gemini Features vs. Autonomous ADK Agent**
   - **Choice**: Deterministic TypeScript analytics engine + Gemini `gemini-4-hydrogen` via `@google/genai` Interactions API (`store: false`).
   - **Why**: Financial calculations (INR revenue, gross/net profit, overdue days, health sub-scores) must be 100% reproducible and never approximated by an LLM. Using Gemini strictly for natural-language understanding (Hindi/Hinglish/English), simple Hindi translation, and prioritized advice eliminates calculation hallucinations and keeps API costs well under $5/month.

2. **Browser-Local Spreadsheet Parsing vs. Server Database Storage**
   - **Choice**: Client-side SheetJS parsing + `localStorage` persistence for uploaded datasets; stateless server AI routes.
   - **Why**: MSME margin sheets and customer credit ledgers stay private in the user's browser without needing Always-On Cloud SQL or storage egress fees, keeping GCP idle cost at $0.

3. **Single Scale-to-Zero Cloud Run Container**
   - **Choice**: Express (`server.ts`) serves both `/api/ai/*` and the built Vite static bundle with `min-instances=0`, `512Mi` memory.
   - **Why**: Avoids CORS split-origin complexity and fits comfortably within the Cloud Run free tier + $5/month budget cap.

4. **Web Speech API for Voice Input & Synthesis**
   - **Choice**: Browser-native `SpeechRecognition` (`hi-IN` / `en-IN`) + `speechSynthesis` with graceful text fallback.
   - **Why**: Zero additional audio API cost while providing instant Hindi/English voice interaction on Chrome/Edge.
