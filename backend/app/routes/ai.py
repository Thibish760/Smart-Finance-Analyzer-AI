from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from pydantic import BaseModel
from app.services.nvidia_service import getNvidiaService
from app.services.categorization import categorizeTransaction

router = APIRouter(prefix="/api/ai", tags=["ai"])

class CategorizeRequest(BaseModel):
    description: str
    merchant: str = ""
    amount: float = 0.0
    type: str = "expense"

class InsightsRequest(BaseModel):
    summary_data: Dict[str, Any]

class BudgetRecRequest(BaseModel):
    income: float
    savings_goal: float
    historical_categories: Dict[str, float]

class ChatRequest(BaseModel):
    message: str
    financial_context: Dict[str, Any]

@router.post("/categorize")
async def aiCategorize(req: CategorizeRequest):
    return await categorizeTransaction(
        description=req.description,
        merchant=req.merchant,
        amount=req.amount,
        tx_type=req.type
    )

@router.post("/insights")
async def aiInsights(req: InsightsRequest):
    svc = getNvidiaService()
    insights = await svc.generateInsights(req.summary_data)
    return {"insights": insights}

@router.post("/budget-recommendation")
async def aiBudgetRecommendation(req: BudgetRecRequest):
    svc = getNvidiaService()
    recs = await svc.generateBudgetRecommendations(
        income=req.income,
        savings_goal=req.savings_goal,
        historical_categories=req.historical_categories
    )
    return recs

@router.post("/chat")
async def aiChat(req: ChatRequest):
    svc = getNvidiaService()
    answer = await svc.chatFinancialAssistant(req.message, req.financial_context)
    return {"reply": answer}
