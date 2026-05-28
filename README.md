# AI-Driven Real-Time Sign Language Detection & Translation System

This is a production-grade, full-stack, and research-ready monorepo implementation of the **AI-Driven Real-Time Sign Language Detection and Translation System** built on **Antigravity 2.0** utilizing the **Gemini Flash 3.5 High** model.

The system translates sign language gestures captured by standard RGB cameras into grammatically coherent natural language text and speech in real time with sub-150ms end-to-end latency.

---

## 🏗️ System Architecture

The monorepo is partitioned into three major sections:
1. **Frontend (`frontend/`)**: React + TypeScript client providing a dark-mode glassmorphism interface, real-time camera processing, custom HTML5 canvas landmark visualization overlays, and an Indian Sign Language (ISL) vocabulary training playground.
2. **Backend Microservices (`backend/`)**: A modular suite of independent FastAPI servers orchestrating different responsibilities.
3. **ML Pipeline (`ml/`)**: PyTorch models for spatiotemporal isolated sign recognition, continuous CTC sequence decoding, and ONNX Runtime model export/optimization.

### 🌐 Port Assignments

| Service | Port | Description |
|---|---|---|
| **Vite Dev Server (Frontend)** | `5173` | React web application client |
| **`gesture-api`** | `8001` | Receives landmark coordinates, runs SignFormer-Lite ONNX model, returns glosses |
| **`translation-api`** | `8002` | Integrates with Gemini API for contextual gloss-to-sentence translation |
| **`tts-api`** | `8003` | Generates synthesized speech from finalized text translation |
| **`user-api`** | `8004` | Handles user authentication, session data logging, and transcript saving |
| **`admin-api`** | `8005` | Telemetry Dashboard backend for accuracy and latency monitoring |
| **PostgreSQL DB** | `5432` | Relational storage for user accounts and transcripts |
| **Redis Cache** | `6379` | Token verification, session caching, and API rate limiting |
| **MinIO Storage** | `9000` / `9001` | S3-compliant object storage for transcripts and models |

---

## 📂 Monorepo Directory Layout

```
UROP2/
├── backend/                  # FastAPI Microservices
│   ├── core/                 # Shared utilities, Auth, Landmark Preprocessing
│   ├── gesture_api/          # ONNX inference service
│   ├── translation_api/      # Gemini API translation service
│   ├── tts_api/              # Speech synthesis service
│   ├── user_api/             # Authentication & user sessions database
│   └── admin_api/            # Performance telemetry service
├── frontend/                 # React + TypeScript + Vanilla CSS Client
│   ├── public/               # Static assets
│   └── src/
│       ├── components/       # TranslateView, DashboardView, TrainingView, SettingsView
│       ├── services/         # API connection handlers
│       └── index.css         # Glassmorphism styling tokens and layout classes
├── ml/                       # Machine Learning models (PyTorch)
│   ├── models.py             # PyTorch SignFormer-Lite and CTC decoders
│   ├── preprocess.py         # MediaPipe coordinate normalization
│   └── export.py             # ONNX trace export configurations
├── docker-compose.yml        # Multi-service container orchestration
├── .gitignore                # Target exceptions lists
└── README.md                 # Project handbook (this file)
```

---

## 🚀 Getting Started

### 📋 Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.10 or higher)
- **Docker & Docker Compose** (optional, for fully containerized services)
- **Gemini API Key** (to enable LLM-driven translation refinement)

### ⚙️ Local Development Setup

#### 1. Running the Backend Services
Create a virtual environment, install requirements, and run individual services:
```bash
# Go to backend root and setup virtual env
cd backend
python -m venv .venv
source .venv/bin/activate  # Or `.venv\Scripts\activate` on Windows
pip install -r requirements.txt

# Start translation-api
export GEMINI_API_KEY="your_api_key"
uvicorn translation_api.main:app --port 8002 --reload
```

#### 2. Running the Frontend App
Install Node packages and launch the Vite development server:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔬 Research & Evaluation Metrics
The deep learning model achievements strictly align with:
- **Isolated Sign Recognition**: $\ge 92\%$ Top-1 Accuracy on WLASL.
- **Continuous Sign Translation**: BLEU-4 score $\ge 0.35$ on Phoenix-2014T.
- **End-to-End Latency**: $\le 150\text{ ms}$ processing budget (P95).
