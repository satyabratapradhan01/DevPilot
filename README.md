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
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-project-structure">Project Structure</a>
</p>

---

## 🚀 What is DevPilot?

**DevPilot** is a full-stack AI-powered application builder inspired by tools like [Bolt.new](https://bolt.new). You describe what you want to build in plain English, and DevPilot:

1. **Classifies** your prompt — is it a React frontend or a Node.js backend?
2. **Generates** a complete, production-ready project using Google Gemini 2.5 Flash (with Groq/LLaMA as fallback).
3. **Mounts** the generated files into a **live WebContainer** (in-browser Node.js runtime) — no server required.
4. **Previews** the running app directly inside the browser, with a Monaco code editor to inspect and edit files.
5. **Supports follow-up chat** — refine your project with further natural-language instructions.

All of this happens without leaving your browser.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Code Generation** | Generates full projects using Gemini 2.5 Flash with Groq (LLaMA 3.3 70B) as automatic fallback |
| 🌐 **In-Browser Runtime** | Uses WebContainers API to run a real Node.js environment in the browser |
| 🖥️ **Live Preview** | Instantly preview your generated app without any local setup |
| 📝 **Monaco Editor** | VS Code-grade editor built into the browser for real-time code inspection |
| 💬 **Follow-up Chat** | Iteratively refine your project with conversational follow-up prompts |
| 🔐 **Auth System** | Full signup/login/forgot-password flow with JWT & OTP via email |
| 📁 **File Tree** | Visual file explorer showing the generated project structure |
| ⚡ **Smart Routing** | Automatically detects if you want a React app or a Node.js API |
| 🎨 **Beautiful UI** | Dark-mode, glassmorphism, smooth animations with Framer Motion |
| 📱 **Responsive** | Fully responsive layout for desktop and mobile |

---

## 🏗️ Architecture

DevPilot has **three separate services** that work together:

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER                              │
│                                                             │
│   ┌──────────────────┐     ┌──────────────────────────┐    │
│   │  React Frontend  │────▶│    WebContainer (WASM)   │    │
│   │  (Vite, port     │     │  Runs generated Node.js  │    │
│   │   5173)          │     │  app in-browser          │    │
│   └────────┬─────────┘     └──────────────────────────┘    │
│            │                                                │
└────────────┼────────────────────────────────────────────────┘
             │ HTTP
    ┌────────▼──────────┐       ┌────────────────────────┐
    │   AI Server (be)  │──────▶│  Google Gemini 2.5     │
    │  TypeScript/Node  │       │  Flash API             │
    │   port 3000       │  ┌───▶│                        │
    └───────────────────┘  │   └────────────────────────┘
                           │       ┌────────────────────────┐
                           └──────▶│  Groq (LLaMA 3.3 70B) │
                                   │  Fallback AI           │
                                   └────────────────────────┘

    ┌───────────────────┐       ┌────────────────────────┐
    │  Auth Server      │──────▶│  MongoDB Atlas         │
    │  (backend)        │       │  User & OTP storage    │
    │   port 5000/8080  │       └────────────────────────┘
    └───────────────────┘
```

### Data Flow

1. User types a prompt in the **Dashboard**
2. Frontend calls `/template` on the **AI Server** → AI classifies the project type (`react` or `node`)
3. Frontend calls `/chat` → AI generates a full project in XML bolt-artifact format
4. Frontend **parses the XML** (`parseXml.js`) to extract files and shell commands
5. Files are **mounted into WebContainer** which boots and runs the app
6. A live **iframe preview** is shown alongside the Monaco editor

---

## 🛠️ Tech Stack

### Frontend (`/frontend`)
| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **Vite 6** | Build tool & dev server |
| **Tailwind CSS 4** | Utility-first styling |
| **Framer Motion** | Animations & transitions |
| **Monaco Editor** | In-browser VS Code editor |
| **WebContainers API** | In-browser Node.js runtime |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client |
| **Lucide React** | Icon library |

### AI Server (`/be`)
| Technology | Purpose |
|---|---|
| **Node.js + Express** | Web server |
| **TypeScript** | Type safety |
| **Google GenAI SDK** | Gemini 2.5 Flash integration |
| **Groq SDK** | LLaMA 3.3 70B fallback |

### Auth Server (`/backend`)
| Technology | Purpose |
|---|---|
| **Node.js + Express** | Web server |
| **MongoDB + Mongoose** | Database & ODM |
| **bcrypt** | Password hashing |
| **JSON Web Token** | Authentication tokens |
| **Nodemailer** | OTP emails via Gmail SMTP |
| **otp-generator** | Secure OTP creation |

---

## 📁 Project Structure

```
DevPilot/
│
├── frontend/                    # React 19 + Vite app
│   └── src/
│       ├── components/
│       │   ├── Dashboard.jsx    # Main AI prompt input & project launcher
│       │   ├── Editor.jsx       # Monaco editor wrapper
│       │   ├── Hero.jsx         # Landing page hero section
│       │   ├── Login.jsx        # JWT-based login form
│       │   ├── SignUp.jsx       # Registration form
│       │   ├── ForgotPassword.jsx  # OTP-based password reset
│       │   ├── Navbar.jsx       # Navigation bar
│       │   ├── Pricing.jsx      # Pricing plans section
│       │   └── builder/
│       │       └── TabView.jsx  # Code/Preview tabs with file explorer
│       ├── pages/
│       │   ├── Home.jsx         # Landing page (assembles all sections)
│       │   └── Builder.jsx      # Full IDE + chat + WebContainer page
│       ├── context/
│       │   └── ApiContext.jsx   # Global API URL configuration
│       ├── hooks/
│       │   └── useWebContainer.js  # WebContainer lifecycle hook
│       ├── utils/
│       │   └── parseXml.js     # Parses bolt-artifact XML from AI response
│       ├── constants.js         # App-wide constants
│       └── App.jsx              # Router & route definitions
│
├── be/                          # AI Server (TypeScript)
│   └── src/
│       ├── index.ts             # Express server, /template & /chat endpoints
│       ├── prompts.ts           # System prompt for Bolt-style code generation
│       ├── constants.ts         # WORK_DIR, allowed HTML elements, etc.
│       ├── stripindents.ts      # Template literal helper
│       └── defaults/
│           ├── react.ts         # Base React project template
│           └── node.ts          # Base Node.js project template
│
└── backend/                     # Auth Server (JavaScript)
    ├── server.js                # Express entry point
    ├── config/
    │   └── db.js                # MongoDB connection
    ├── models/
    │   └── User.js              # User schema (name, email, password, OTP)
    ├── controllers/
    │   └── authController.js    # signup, login, sendOTP, forgotPassword
    └── routes/
        └── authRoutes.js        # /api/auth/* route definitions
```

---

## 🚦 Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- A **MongoDB** database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A **Google Gemini API Key** → [Get one here](https://aistudio.google.com/app/apikey)
- A **Groq API Key** → [Get one here](https://console.groq.com/)
- A **Gmail account** for sending OTP emails

---

### 1. Clone the Repository

```bash
git clone https://github.com/satyabratapradhan01/DevPilot.git
cd DevPilot
```

---

### 2. Set Up the AI Server (`/be`)

```bash
cd be
npm install
```

Create a `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

Start the AI server:

```bash
npm run dev
# Server runs on http://localhost:3000
```

---

### 3. Set Up the Auth Server (`/backend`)

```bash
cd ../backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
EMAIL=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

> **Note:** For `EMAIL_PASS`, use a [Gmail App Password](https://support.google.com/accounts/answer/185833), not your regular Gmail password.

Start the auth server:

```bash
node server.js
# Server runs on http://localhost:5000
```

---

### 4. Set Up the Frontend (`/frontend`)

```bash
cd ../frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

### 5. Open the App

Navigate to **http://localhost:5173** in your browser.

> **Important:** DevPilot uses the **WebContainers API**, which requires cross-origin isolation headers. Use Chrome or Edge for best compatibility.

---

## 📡 API Reference

### AI Server (`http://localhost:3000`)

#### `POST /template`
Classifies a prompt and returns the base project template files.

**Request:**
```json
{
  "prompt": "Build a todo app with React"
}
```

**Response:**
```json
{
  "prompts": ["<base_prompt>", "<template_files_prompt>"],
  "uiPrompts": ["<react_or_node_base_template>"]
}
```

#### `POST /chat`
Sends the conversation to the AI and returns generated project files.

**Request:**
```json
{
  "messages": [
    { "role": "user", "content": "<base_prompt>" },
    { "role": "user", "content": "Build a todo app with React" }
  ]
}
```

**Response:**
```json
{
  "response": "<boltArtifact>...<boltAction type=\"file\" filePath=\"src/App.jsx\">...</boltAction>...</boltArtifact>"
}
```

---

### Auth Server (`http://localhost:5000/api/auth`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/signup` | Register a new user |
| `POST` | `/login` | Login and receive a JWT token |
| `POST` | `/send-otp` | Send a 6-digit OTP to email for password reset |
| `POST` | `/forgot-password` | Reset password using a valid OTP |

---

## 🔑 Environment Variables

### `/be/.env`
| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (primary AI) |
| `GROQ_API_KEY` | Groq API key (fallback AI — LLaMA 3.3 70B) |

### `/backend/.env`
| Variable | Description |
|---|---|
| `PORT` | Server port (default: `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `EMAIL` | Gmail address for sending OTPs |
| `EMAIL_PASS` | Gmail App Password |

---

## 🤖 AI Fallback Architecture

DevPilot uses a **Gemini → Groq fallback** pattern for resilience:

```
User Prompt
     │
     ▼
┌─────────────┐   success   ┌──────────────────────┐
│   Gemini    │────────────▶│  Generated Response  │
│  2.5 Flash  │             └──────────────────────┘
└──────┬──────┘
       │ error / rate-limit
       ▼
┌─────────────┐   success   ┌──────────────────────┐
│    Groq     │────────────▶│  Generated Response  │
│ LLaMA 3.3   │             └──────────────────────┘
│   70B       │
└─────────────┘
```

---

## 🛣️ Roadmap

- [ ] User auth integrated with the builder (save projects per user)
- [ ] Project persistence & cloud storage
- [ ] GitHub import / export
- [ ] Figma design-to-code import
- [ ] Team collaboration & shared projects
- [ ] Deployment integration (Vercel / Netlify one-click)
- [ ] Multiple AI model selection in UI
- [ ] Custom design system support

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add some amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Satya Brata Pradhan**

- GitHub: [@satyabratapradhan01](https://github.com/satyabratapradhan01)

---

<p align="center">Made with ❤️ and ⚡ by Satya Brata Pradhan</p>
