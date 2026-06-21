# ResumeAI — AI-powered Resume Analyzer

An end-to-end full-stack project built with React, Spring Boot, Python/Flask, MySQL, and the Anthropic Claude API.

---

## Live Demo

| Service    | URL                                       |
|------------|-------------------------------------------|
| Frontend   | https://resume-analyzer.vercel.app        |
| Backend    | https://resume-backend.onrender.com       |
| AI Service | https://resume-ai.onrender.com            |

---

## Architecture

```
React (Vercel)
      │  JWT + REST
      ▼
Spring Boot (Render :8080)
      │  Multipart upload
      ▼
Flask AI Service (Render :5000)
      │  Anthropic Claude API
      ▼
MySQL (Railway)
```

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Axios, React Router |
| Backend    | Java 17, Spring Boot 3, Spring Security, JWT |
| AI Service | Python 3.11, Flask, pdfplumber, Anthropic SDK |
| Database   | MySQL 8 (Railway)                 |
| Deploy     | Vercel (FE), Render (BE + AI), Railway (DB) |

---

## Features

- JWT authentication (register / login)
- PDF resume upload
- Claude AI analysis: ATS score, overall score, skill gaps, job role matching, improvement suggestions
- Resume history per user
- Full deployment on free-tier cloud platforms

---

## Project Structure

```
ai-resume-analyzer/
├── frontend/          # React + Vite app
│   └── src/
│       ├── pages/     # Login, Register, Dashboard, UploadResume, Result
│       ├── context/   # AuthContext (JWT state)
│       └── utils/     # Axios instance with interceptors
├── backend/           # Spring Boot
│   └── src/main/java/com/resumeai/
│       ├── controller/  # AuthController, ResumeController
│       ├── entity/      # User, Resume, Analysis
│       ├── repository/  # JPA repositories
│       ├── security/    # JwtUtil, JwtAuthFilter
│       ├── service/     # AiService, CustomUserDetailsService
│       └── config/      # SecurityConfig (CORS + JWT filter chain)
├── ai-service/        # Python Flask microservice
│   ├── app.py         # /analyze endpoint → Claude API
│   └── requirements.txt
└── database/
    └── schema.sql     # MySQL table definitions
```

---

## Local Setup

### 1. Database

```bash
mysql -u root -p < database/schema.sql
```

### 2. AI Service

```bash
cd ai-service
pip install -r requirements.txt
export ANTHROPIC_API_KEY=sk-ant-...
python app.py
# Running on http://localhost:5000
```

### 3. Backend

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/resume_analyzer
spring.datasource.username=root
spring.datasource.password=yourpassword
jwt.secret=your-256-bit-secret-key-change-this
ai.service.url=http://localhost:5000
```

```bash
cd backend
mvn spring-boot:run
# Running on http://localhost:8080
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint                      | Auth | Description              |
|--------|-------------------------------|------|--------------------------|
| POST   | /api/auth/register            | ✗    | Create account           |
| POST   | /api/auth/login               | ✗    | Login, returns JWT token |
| POST   | /api/resume/upload            | ✓    | Upload + analyze resume  |
| GET    | /api/resume/history           | ✓    | List user's past resumes |
| GET    | /api/resume/{id}/analysis     | ✓    | Get full analysis result |

---

## Deployment

### Railway (MySQL)
1. Create project → add MySQL plugin
2. Copy connection string to `application.properties`

### Render (AI Service)
1. New Web Service → connect repo → root directory: `ai-service`
2. Build: `pip install -r requirements.txt`
3. Start: `gunicorn app:app`
4. Add env var: `ANTHROPIC_API_KEY=sk-ant-...`

### Render (Spring Boot)
1. New Web Service → root directory: `backend`
2. Build: `mvn clean package -DskipTests`
3. Start: `java -jar target/resume-analyzer-1.0.0.jar`
4. Add all env vars from `application.properties`

### Vercel (React)
1. Import repo → root directory: `frontend`
2. Add env var: `VITE_API_URL=https://resume-backend.onrender.com`
3. Deploy

---

## Resume Points (for CV)

```
• Developed an AI-powered Resume Analyzer using React, Spring Boot, MySQL, and the Claude API.
• Implemented ATS scoring, skill extraction, job-role prediction, and resume improvement recommendations.
• Deployed a microservices architecture on cloud platforms with JWT authentication and RESTful APIs.
```

---

## Author

Built as a portfolio project demonstrating full-stack, AI integration, and cloud deployment skills.
