<h1 align="center">
  <br>
  ⚡ DevPilot
  <br>
</h1>

<h4 align="center">An AI-powered web app builder — describe your idea, get a full project in seconds.</h4>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Gemini_2.5_Flash-AI-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-api-reference">API Reference</a>
</p>

---

## 🚀 What is DevPilot?

**DevPilot** is a full-stack AI-powered application builder inspired by [Bolt.new](https://bolt.new). Describe what you want to build in plain English, and DevPilot:

1. **Classifies** your prompt — React frontend or Node.js backend (`POST /api/template`).
2. **Generates** a complete, multi-file project using Google Gemini 2.5 Flash (with automatic continuation on long outputs and Groq fallback).
3. **Mounts** the generated files into a **live WebContainer** (in-browser Node.js runtime) and executes generated shell steps automatically.
4. **Previews** the running app directly inside the browser alongside an editable **Monaco Code Editor**.
5. **Supports follow-up chat** — iteratively refine your project while keeping structured conversation turns.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Code Generation** | Generates full projects with Gemini 2.5 Flash (`65K` output budget + auto-continuation) and Groq (`openai/gpt-oss-120b`) fallback |
| 🌐 **In-Browser Runtime** | Uses `@webcontainer/api` to install dependencies, run shell actions, and boot Vite/Node inside the browser |
| 🖥️ **Persistent Live Preview** | Keeps the WebContainer dev server alive while switching between **Code** and **Preview** tabs |
| 📝 **Editable Monaco IDE** | Local `monaco-editor` setup (COEP-compatible) with live file editing synced via WebContainer HMR |
| 💬 **Structured Follow-Up Chat** | Preserves `user` / `assistant` conversation turns for iterative code modifications |
| 🔐 **Passwordless Auth** | Sign up & log in via **Google OAuth 2.0**, **GitHub OAuth 2.0**, or **Gmail 6-digit OTP** with JWT sessions |
| 🛡️ **Protected Builder Routes** | Frontend `ProtectedRoute` + `/api/auth/me` profile integration with `OAuthCallback` handling |
| 📁 **File Explorer** | Interactive file tree displaying generated folders and files |
| ⚡ **Smart Routing** | Flexible LLM template detection (`react` or `node`) |

---

## 🏗️ Architecture

DevPilot runs as **two unified services** — a React + Vite frontend (`5173`) and a TypeScript Express MVC backend (`3000`) handling both AI generation and authentication:

```text
┌────────────────────────────────────────────────────────────────┐
│                           BROWSER                              │
│                                                                │
│   ┌───────────────────┐       ┌────────────────────────────┐   │
│   │  React Frontend   │──────▶│     WebContainer (WASM)    │   │
│   │  (Vite, port      │       │  Runs npm install, shell   │   │
│   │   5173, COOP/COEP)│       │  commands & dev preview    │   │
│   └─────────┬─────────┘       └────────────────────────────┘   │
│             │                                                  │
└─────────────┼──────────────────────────────────────────────────┘
              │ HTTP / OAuth Redirects
   ┌──────────▼───────────────────────────────┐
   │      Unified Backend (/backend)          │
   │      TypeScript / Express, port 3000     │
   └────┬───────────────┬────────────────┬────┘
        │               │                │
        ▼               ▼                ▼
┌──────────────┐ ┌─────────────┐ ┌───────────────────────────┐
│ Gemini 2.5   │ │ Groq Cloud  │ │ MongoDB + Gmail SMTP +    │
│ Flash (Pri.) │ │ (Fallback)  │ │ Google / GitHub OAuth 2.0 │
└──────────────┘ └─────────────┘ └───────────────────────────┘
```

### Data Flow

1. User authenticates via **Google OAuth**, **GitHub OAuth**, or **Gmail OTP** (issued a 7-day JWT).
2. User enters a prompt in **Dashboard** (`POST /api/template` classifies `react` or `node`).
3. Frontend calls `POST /api/chat` with structured conversation turns; backend returns `<boltArtifact>` XML.
4. Frontend parses XML (`parseXml.js`), mounts files into **WebContainer**, runs shell steps, and displays the live **Preview** + editable **Monaco Editor**.

---

## 🛠️ Tech Stack

### Frontend (`/frontend`)
| Technology | Purpose |
|---|---|
| **React 19** & **Vite 6** | UI framework & dev server (configured with `COOP`/`COEP` headers for WebContainers) |
| **Tailwind CSS 4** & **Motion** | Styling and animations |
| **@monaco-editor/react** + **monaco-editor** | Local in-browser code editor |
| **@webcontainer/api** | In-browser Node.js runtime |
| **React Router v7** | Routing (`ProtectedRoute`, `OAuthCallback`) |
| **Axios** & **Lucide React** | HTTP client & icons |

### Backend (`/backend`)
| Technology | Purpose |
|---|---|
| **Node.js + Express + TypeScript** | Unified MVC REST server (AI + Auth) |
| **Google GenAI SDK** | Gemini 2.5 Flash primary code generation (`CONTINUE_PROMPT` auto-continuation) |
| **Groq SDK** | `openai/gpt-oss-120b` fallback |
| **MongoDB + Mongoose** | `User` and `OtpVerification` (TTL) storage |
| **bcrypt** & **jsonwebtoken** | OTP hashing & JWT auth / registration session tokens |
| **Nodemailer** & **cookie-parser** | Gmail SMTP OTP delivery & OAuth `state` CSRF cookies |

---

## 📁 Project Structure

```text
DevPilot2/
├── frontend/
│   ├── vite.config.js                      # COOP/COEP headers for WebContainers
│   └── src/
│       ├── App.jsx                         # Public & ProtectedRoute route definitions
│       ├── main.jsx                        # Entry point (loads local Monaco setup)
│       ├── context/
│       │   └── ApiContext.jsx              # Backend & Auth base URLs (http://localhost:3000)
│       ├── hooks/
│       │   └── useWebContainer.js          # Singleton WebContainer boot hook
│       ├── utils/
│       │   ├── monacoSetup.js              # Local Monaco loader & Vite worker config
│       │   └── parseXml.js                 # Parses <boltArtifact> / <boltAction> XML
│       ├── pages/
│       │   ├── Home.jsx                    # Landing page
│       │   ├── Builder.jsx                 # IDE, WebContainer sync, shell runner & chat
│       │   └── OAuthCallback.jsx           # Handles #token= redirect from Google/GitHub OAuth
│       └── components/
│           ├── Dashboard.jsx               # Prompt launcher, /me user profile & logout
│           ├── Login.jsx                   # Google/GitHub OAuth + 2-step Gmail OTP login
│           ├── SignUp.jsx                  # Google/GitHub OAuth + 3-step Gmail OTP signup
│           ├── ProtectedRoute.jsx          # JWT route guard
│           └── builder/
│               ├── TabView.jsx             # Code / Preview tab container (keeps preview mounted)
│               ├── FileExplorer.jsx        # Project file tree
│               ├── CodeEditor.jsx          # Editable Monaco editor with breadcrumbs
│               ├── PreviewFrame.jsx        # WebContainer npm install/dev & iframe preview
│               └── Loader.jsx              # Status loader
│
└── backend/
    └── src/
        ├── index.ts                        # Express entry point, DB connect, CORS, cookies, routes
        ├── prompts.ts                      # System & continuation prompts
        ├── constants.ts                    # WORK_DIR & allowed HTML tags
        ├── stripindents.ts                 # Template helper
        ├── config/
        │   ├── db.ts                       # MongoDB connection
        │   ├── aiClients.ts                # Gemini & Groq client setup
        │   └── mailer.ts                   # Nodemailer Gmail SMTP transporter
        ├── models/
        │   ├── User.ts                     # User schema (name, email, profession, OAuth IDs)
        │   ├── OtpVerification.ts          # Hashed OTP + 5m TTL + attempt tracking
        │   └── auth.types.ts               # JWT & OAuth TypeScript interfaces
        ├── types/
        │   └── ai.types.ts                 # ChatMessage interface
        ├── middleware/
        │   └── authMiddleware.ts           # Bearer JWT verification (`requireAuth`)
        ├── services/
        │   ├── aiService.ts                # askGemini (65K + auto-continue), askGroq, parseTemplateType
        │   ├── otpService.ts               # Generate, hash, email & verify 6-digit OTPs
        │   └── tokenService.ts             # Sign/verify 7d auth JWT & 15m registration JWT
        ├── controllers/
        │   ├── templateController.ts       # POST /api/template
        │   ├── chatController.ts           # POST /api/chat
        │   ├── authController.ts           # Gmail OTP signup/login & /me handlers
        │   └── oauthController.ts          # Google & GitHub OAuth 2.0 handlers
        ├── Router/
        │   ├── aiRoutes.ts                 # /api/template, /api/chat, /api/chat/stream
        │   └── authRoutes.ts               # /api/auth/* routes
        └── defaults/
            ├── react.ts                    # React + Vite + Tailwind starter template
            └── node.ts                     # Node.js starter template
```

---

## 🚦 Getting Started

### Prerequisites

- **Node.js** >= 18 & **npm** >= 9
- **MongoDB** (local instance or MongoDB Atlas)
- **Google Gemini API Key** & **Groq API Key**
- **Gmail account + App Password** (for sending 6-digit OTP emails)
- **Google OAuth Client** & **GitHub OAuth App** credentials:
  - Google redirect URI: `http://localhost:3000/api/auth/google/callback`
  - GitHub callback URL: `http://localhost:3000/api/auth/github/callback`

---

### 1. Set Up the Unified Backend (`/backend`)

```bash
cd backend
npm install
```

Create `backend/.env` (see [backend/.env.example](file:///c:/Users/Vivobook/OneDrive/Desktop/DevPilot2/backend/.env.example)):

```env
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key

PORT=3000
MONGO_URI=mongodb://localhost:27017/DevPilot
JWT_SECRET=your_super_secret_jwt_key

EMAIL=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

Start the backend:

```bash
npm run dev
# Server runs on http://localhost:3000
```

---

### 2. Set Up the Frontend (`/frontend`)

```bash
cd ../frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

Open **http://localhost:5173** in Chrome or Edge (recommended for WebContainers).

---

## 📡 API Reference (`http://localhost:3000`)

### AI Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/template` | Classifies prompt (`react` or `node`) and returns base template prompts |
| `POST` | `/api/chat` | Accepts `{ messages }` and returns generated `<boltArtifact>` XML |
| `POST` | `/api/chat/stream` | Streams Server-Sent Events (`StreamEvent`) during code generation |

### Auth Endpoints (`/api/auth`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register-otp/send` | Sends 6-digit OTP to a new user's Gmail |
| `POST` | `/register-otp/verify` | Verifies OTP and returns a short-lived `registrationToken` |
| `POST` | `/register-otp/complete` | Saves `name` & `profession`, creates user, returns 7-day JWT |
| `POST` | `/login-otp/send` | Sends 6-digit login OTP to an existing user's Gmail |
| `POST` | `/login-otp/verify` | Verifies login OTP and returns 7-day JWT |
| `GET` | `/google` | Starts Google OAuth 2.0 flow |
| `GET` | `/google/callback` | Handles Google OAuth callback & redirects to `/oauth/callback#token=...` |
| `GET` | `/github` | Starts GitHub OAuth 2.0 flow |
| `GET` | `/github/callback` | Handles GitHub OAuth callback & redirects to `/oauth/callback#token=...` |
| `GET` | `/me` | Returns authenticated user profile (`Authorization: Bearer <token>`) |

---

## 🛣️ Roadmap

- [x] Passwordless auth (Google OAuth, GitHub OAuth, Gmail OTP)
- [x] Editable Monaco IDE + persistent WebContainer Preview
- [ ] Project persistence & saved user projects in MongoDB
- [ ] GitHub repository export / import
- [ ] One-click deployment (Vercel / Netlify)
- [ ] Multiple AI model selection in UI

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">Made with ❤️ and ⚡ by Satyabrata Pradhan</p>
