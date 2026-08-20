# 🎓 AI-Powered Academic Dropout Prediction & Intervention System
> **Hackathon Submission | SDG 4: Quality Education**  
> Internal Hackathon Round — August 2026  
> Team: BRIDGE_TECHIES  

---

## 📋 Project Objective

Across India, a significant share of enrolled students never complete their education. Government data (UDISE+ and AISHE) confirms that dropout rates peak at the secondary and undergraduate levels. The warning signs — falling attendance, slipping grades, disengagement, and financial stress — are visible weeks or months before a student leaves, yet they remain scattered across disconnected institutional silos.

This platform unifies **attendance, academic performance, learning behaviour, and socio-economic indicators** into a single, explainable student risk profile. It generates a **Dropout Probability (D.P.) score (0–100%)**, routes at-risk students to mentors via a prioritized dashboard, and closes the intervention loop with an **Agentic AI Mentor** that proactively engages students and escalates to human counsellors when necessary.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Unified Risk Profiling** | Combines 4 data dimensions (Attendance, Academic, Behaviour, Socio-Economic) into one view |
| **Ensemble ML Prediction** | Stacking ensemble (Random Forest + Gradient Boosting + Logistic Regression) with SMOTE for class imbalance |
| **Explainable AI (XAI)** | SHAP-based predictions translated into plain-language explanations for mentors |
| **Rule Engine Fallback** | Configurable rule-based scoring works from Day 1 without historical training data |
| **Mentor Dashboard** | Colour-coded (Green/Amber/Red) risk table with drill-down analytics, radar charts, and trend lines |
| **Intervention Recommendations** | Auto-suggests actions based on dominant risk driver (attendance, academic, financial, engagement) |
| **Agentic AI Mentor** | Tiered AI chat assistant (Tier 1 check-in → Tier 2 support → Tier 3 human escalation) with crisis detection |
| **Outcome Tracking** | Logs interventions and tracks whether risk scores improve post-intervention |
| **Admin Analytics** | Institution-wide dashboards with department-wise risk heatmaps and CSV upload |
| **Role-Based Access** | Separate Mentor and Admin views with JWT authentication |

---

## 🛠 Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Recharts, Lucide React, React Router v6 |
| **Backend** | Python, FastAPI, SQLAlchemy, Pydantic |
| **ML/Data** | scikit-learn, imbalanced-learn (SMOTE), SHAP, pandas, numpy |
| **Database** | PostgreSQL 15 (with SQLite fallback for local dev) |
| **AI Layer** | OpenAI GPT-3.5-turbo (with strict escalation guardrails) |
| **Auth** | JWT (python-jose), bcrypt (passlib) |
| **DevOps** | Docker, Docker Compose |
| **Version Control** | Git, GitHub |

---

## 🏗 Architecture

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│    React UI     │──────▶│     FastAPI     │──────▶│   PostgreSQL    │
│   (Port 5173)   │◀──────│   (Port 8000)   │◀──────│   (Port 5432)   │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
             ┌─────────────┐               ┌─────────────┐
             │  ML Engine  │               │  AI Mentor  │
             │   (SHAP +   │               │  (OpenAI)   │
             │  Ensemble)  │               └─────────────┘
             └─────────────┘                      │
                    │                             │
                    └──────────────┬──────────────┘
                                   ▼
                        ┌─────────────────────┐
                        │   Mentor Dash       │
                        │   Student Detail    │
                        │   Chat Interface    │
                        │   Admin Analytics   │
                        └─────────────────────┘
```

---

## 🚀 Setup / Installation Instructions

### Prerequisites
- Docker & Docker Compose
- Git
- (Optional) Node.js 20+ if running frontend locally
- (Optional) Python 3.11+ if running backend locally

### Method 1: Docker Compose (Recommended — One Command)

```bash
# 1. Clone the repository
git clone https://github.com/het12779-ui/Bridge_Techies-ai-dropout-predictor.git
cd Bridge_Techies-ai-dropout-predictor

# 2. Create environment file
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY if you want AI chat features

# 3. Start all services
docker-compose up --build

# 4. Access the application
# Frontend: http://localhost:5173
# API Docs: http://localhost:8000/docs
# Default Login:
# Mentor: mentor@ldrphackathon.com / hackathon2026
# Admin: admin@ldrphackathon.com / hackathon2026
```

### Method 2: Manual Setup

#### Backend:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variables
export DATABASE_URL="postgresql://hackathon:hackathon2026@localhost:5432/dropout_predictor"
export SECRET_KEY="your-secret-key"
export OPENAI_API_KEY="sk-your-key"

# Run
uvicorn main:app --reload --port 8000
```

#### Frontend:
```bash
cd frontend
npm install
npm run dev
```

#### Database:
```bash
# Ensure PostgreSQL is running, then tables auto-create on startup
# Or run manually:
cd backend
python init_db.py
python seed_data.py
```

---

## 📁 Project Structure

```
ai-dropout-predictor/
├── docker-compose.yml          # Orchestrates all services
├── .env.example                # Environment variable template
├── .gitignore                  # Excludes node_modules, __pycache__, models
├── .dockerignore               # Docker build exclusions
├── README.md                   # This file
├── backend/
│   ├── Dockerfile              # Python 3.11 slim image
│   ├── requirements.txt        # Python dependencies
│   ├── main.py                 # FastAPI app with all endpoints
│   ├── database.py             # SQLAlchemy engine & session
│   ├── models.py               # Database ORM models
│   ├── schemas.py              # Pydantic request/response models
│   ├── auth.py                 # JWT token & password hashing
│   ├── ml_engine.py            # Ensemble model + SHAP + rule engine
│   ├── ai_mentor.py            # OpenAI integration with guardrails
│   ├── init_db.py              # Creates tables
│   ├── seed_data.py            # Generates 500 synthetic students
│   └── init.sql                # PostgreSQL initialization
└── frontend/
    ├── Dockerfile              # Node 20 Alpine image
    ├── package.json            # Node dependencies
    ├── vite.config.js          # Vite config with path aliases
    ├── tailwind.config.js      # Custom theme with design tokens
    ├── postcss.config.js       # Tailwind + Autoprefixer
    ├── index.html              # Entry HTML with Google Fonts
    └── src/
        ├── main.jsx            # React entry point
        ├── App.jsx             # Root component with AuthProvider
        ├── router/
        │   └── AppRouter.jsx   # Protected routes configuration
        ├── context/
        │   └── AuthContext.jsx # Global auth state (login/logout/user)
        ├── services/
        │   └── api.js          # Axios instance with JWT interceptor
        ├── utils/
        │   ├── cn.js           # Tailwind class merger
        │   └── constants.js    # Risk colors, nav items, departments
        ├── components/
        │   ├── Layout/
        │   │   ├── Layout.jsx  # Sidebar + Header + Content
        │   │   ├── Sidebar.jsx # Navigation with role filtering
        │   │   └── Header.jsx  # Search + Notifications + Profile
        │   ├── ui/
        │   │   ├── RiskBadge.jsx # Green/Amber/Red tier badges
        │   │   └── StatCard.jsx  # Dashboard metric cards
        │   ├── data-display/
        │   │   ├── RiskTable.jsx        # Sortable student list
        │   │   ├── RadarChart.jsx       # 4-dimension radar
        │   │   ├── TrendChart.jsx       # DP score over time
        │   │   └── DepartmentChart.jsx  # Risk by department bars
        │   ├── intervention/
        │   │   └── InterventionCard.jsx # Actionable recommendation cards
        │   └── Chat/
        │       ├── MessageBubble.jsx    # AI/Student message bubbles
        │       └── EscalationBanner.jsx # Human handoff alert
        ├── pages/
        │   ├── Login.jsx           # Split-screen auth (login/register)
        │   ├── Dashboard.jsx       # Main mentor view with stats + table
        │   ├── StudentDetail.jsx   # Drill-down profile with charts
        │   ├── ChatInterface.jsx   # AI Mentor chat with quick replies
        │   ├── InterventionLog.jsx # CRUD intervention tracking
        │   └── AdminAnalytics.jsx  # Institution-wide analytics + upload
        └── styles/
            └── index.css           # Tailwind directives + custom animations
```

---

## ✅ Current Implementation Status

| Feature | Status | Notes |
|---|---|---|
| **Docker Compose Setup** | ✅ Complete | One-command full stack launch |
| **PostgreSQL + SQLAlchemy ORM** | ✅ Complete | Auto-migration on startup |
| **JWT Authentication** | ✅ Complete | Register/Login/Logout with role-based access |
| **Synthetic Data Generator** | ✅ Complete | 500 realistic student records with correlated risk |
| **ML Prediction Engine** | ✅ Complete | Stacking ensemble (RF + GB + LR) + SMOTE |
| **SHAP Explainability** | ✅ Complete | Plain-language explanations per prediction |
| **Rule Engine Fallback** | ✅ Complete | Transparent thresholds, blends with ML |
| **Mentor Dashboard** | ✅ Complete | Stats cards, risk table, department chart |
| **Student Detail View** | ✅ Complete | Radar chart, trend line, explanations, interventions |
| **Intervention System** | ✅ Complete | Create, update status, track outcomes |
| **AI Mentor Chat** | ✅ Complete | Tier 1/2/3 logic with crisis keyword escalation |
| **Admin Analytics** | ✅ Complete | Department risk chart + CSV upload |
| **Responsive Design** | ✅ Complete | Works on desktop, laptop, tablet |
| **Email Notifications** | 🔄 Mock | Console logging (SendGrid integration ready) |
| **Real ERP Integration** | ⏳ Future | CSV upload simulates ERP ingestion |

---

## 🎥 Demo Video

**Video Link**: [Upload your original demo video to Google Drive/YouTube and paste link here]

### Demo Script (3 minutes):
1. **0:00–0:30** — Login as Mentor, show Dashboard with 500 students and risk distribution
2. **0:30–1:15** — Click High Risk student, show Radar Chart, Trend Line, SHAP explanation, assign intervention
3. **1:15–1:45** — Open AI Chat for Medium Risk student, show proactive outreach and quick replies
4. **1:45–2:30** — Simulate escalation (Red tier), show banner, verify mentor notification
5. **2:30–3:00** — Login as Admin, show Analytics, upload CSV, confirm data ingestion

---

## 👥 Team

| Role | Responsibility |
|---|---|
| **Data/ML Lead** | Dataset, feature engineering, model training, SHAP |
| **Backend Lead** | FastAPI, database, rule engine, auth |
| **Frontend Lead** | React dashboard, charts, responsive UI |
| **AI/Conversational Lead** | Agentic mentor prompting, escalation logic |
| **Research & Presentation** | Problem research, competitive analysis, README |

---

## 📄 License

MIT License — Open Source for Public Educational Institutions

---

## 🙏 Acknowledgements

- **UDISE+ & AISHE** (Government of India) for dropout statistics
- **Georgia State University GPS Advising** for early-warning system research
- **UNESCO Ethical AI in Education Framework**
- **UCI Machine Learning Repository** — "Predict Students' Dropout and Academic Success" dataset
