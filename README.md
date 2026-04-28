# PrepPilot MVP

An EdTech MVP for Indian competitive exam preparation with:

- syllabus tracking broken into daily micro-goals
- exam-specific planning for SSC CHSL, SSC CGL, and UPSC
- AI-backed practice generation for reasoning and quantitative aptitude
- local fallback practice generation when no API key is configured

## Run locally

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env`
3. Add your `OPENAI_API_KEY`
4. Start the app:
   `npm run dev`

The app will be available at `http://localhost:3000`.

If no API key is configured, the dashboard still works and the practice area uses built-in fallback question generation.
