from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import statements, analytics, ai

app = FastAPI(
    title="Smart Finance Analyzer API",
    description="Backend service for bank statement parsing, financial analytics, expense forecasting, and NVIDIA Nemotron AI insights.",
    version="1.0.0"
)

# Enable CORS for React Vite Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(statements.router)
app.include_router(analytics.router)
app.include_router(ai.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Smart Finance Analyzer API",
        "ai_model": "nvidia/nemotron-3-nano-30b-a3b"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok"}
