# Career Command Centre

A production-ready, high-fidelity SaaS productivity platform designed for managing job pipelines, optimizing resume ATS keywords, generating custom recruiter messages, and preparing STAR interview briefs. 

Unlike generic chatbot wrappers, this application uses a structured SaaS dashboard aesthetic inspired by tools like Linear and Stripe.

---

## Technical Stack & Architecture

- **Frontend**: React 19 + Vite 8 + TypeScript 6 + Tailwind CSS 4
- **Charts & Graphics**: Recharts (with custom light/dark theme curves)
- **Icons**: Lucide React
- **Animations**: Framer Motion (subtle interactions only)
- **Backend**: Node.js 24 + Express 5 (TypeScript compiled via TSX)
- **Database ORM**: Prisma 6 (configured for zero-compilation local SQLite database)
- **AI Integration**: Dual-Mode AI Service supporting **Lemma SDK** (`LemmaClient`) or Direct **OpenAI SDK** fallback.

---

## Folder Structure

```
my-careermate/
├── backend/                  # Node.js Express API Server
│   ├── prisma/
│   │   ├── schema.prisma     # Prisma SQLite database schema
│   │   └── seed.ts           # Sample seed script for mock data
│   ├── src/
│   │   ├── controllers/      # Request/Response handlers
│   │   │   ├── aiController.ts
│   │   │   ├── docController.ts
│   │   │   ├── jobController.ts
│   │   │   └── settingsController.ts
│   │   ├── prompts/          # AI Prompt configuration file
│   │   │   └── promptConfig.ts
│   │   ├── routes/           # Express Router mappings
│   │   │   ├── aiRoutes.ts
│   │   │   ├── docRoutes.ts
│   │   │   ├── jobRoutes.ts
│   │   │   └── settingsRoutes.ts
│   │   ├── services/         # Integrations & Business Services
│   │   │   └── aiService.ts
│   │   └── server.ts         # Server bootstrapper entrypoint
│   ├── package.json          # Backend dependencies & run scripts
│   └── tsconfig.json         # Backend TypeScript compiler settings
│
├── src/                      # React Frontend Source Code
│   ├── components/           # Reusable UI widgets & layouts
│   │   ├── SidebarLayout.tsx # Linear-style navigation drawer
│   │   └── Toast.tsx         # Slide-in toast notification system
│   ├── pages/                # Workspace page templates
│   │   ├── Dashboard.tsx     # Metrics grid & recharts AreaChart
│   │   ├── Documents.tsx     # Managed cover letters & resume links
│   │   ├── InterviewPrep.tsx # STAR accordion question bank
│   │   ├── JobParser.tsx     # raw JD parser & direct tracker insertion
│   │   ├── JobTracker.tsx    # Kanban board, sorting table & calendar
│   │   ├── MessageGenerator.tsx # Tailored LinkedIn & Email generator
│   │   ├── ResumeAnalyzer.tsx  # Circular ATS score gauge & rewrites
│   │   └── Settings.tsx      # API Keys & appearance theme toggles
│   ├── services/
│   │   └── api.ts            # Frontend fetching client & models
│   ├── App.tsx               # Root tab manager & settings toggler
│   ├── main.tsx              # Mount client
│   └── index.css             # Tailwind design theme definitions
│
├── package.json              # Frontend dependencies
├── tailwind.config.js        # Tailwind configurations
└── vite.config.ts            # Vite plugins configuration
```

---

## Installation & Setup Guide

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) (v18 or higher) and `npm` installed.

### 2. Backend Setup
1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install the server dependencies:
   ```bash
   npm install
   ```
3. Set up the local environment variables. Create a `.env` file in the `backend/` directory:
   ```env
   DATABASE_URL="file:./dev.db"
   PORT=5000
   ```
4. Generate the database Client and run migrations:
   ```bash
   npx prisma db push
   ```
5. Seed the database with sample pipeline data:
   ```bash
   npm run seed
   ```
6. Start the API development server:
   ```bash
   npm run dev
   ```
   The backend API will start running on [http://localhost:5000](http://localhost:5000).

### 3. Frontend Setup
1. Open a new terminal in the root workspace directory (`my-careermate/`):
   ```bash
   npm install
   ```
2. Start the Vite React client:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to the local client address: [http://localhost:5173](http://localhost:5173).

---

## AI SDK Integration & Credentials

The application runs out of the box in **Demo Mode**, generating mock datasets (including ATS scores, keywords, Star responses, and cold outreach copies) so you can review the aesthetics immediately.

To connect your actual AI services:
1. Navigate to the **Settings** page in the left sidebar.
2. Enter your credentials:
   - **OpenAI API Key**: To use direct OpenAI completions (using `gpt-4o-mini`).
   - **Lemma API key & Workspace URL**: To connect via the official `lemma-sdk` and route calls through your Lemma workspace pods.
3. Click **Save Configurations**. The backend will automatically swap from mock data to real-time generative calls.
