from fastapi import APIRouter
from typing import List, Dict, Any
from pydantic import BaseModel
from app.services.forecasting import generateExpenseForecast
from app.services.health_score import calculateFinancialHealthScore

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

class AnalyticsRequest(BaseModel):
    transactions: List[Dict[str, Any]]
    budgets: List[Dict[str, Any]] = []

@router.post("/forecast")
async def getExpenseForecast(req: AnalyticsRequest):
    forecast = await generateExpenseForecast(req.transactions)
    return forecast

@router.post("/health-score")
async def getHealthScore(req: AnalyticsRequest):
    total_income = sum(float(tx.get("amount", 0)) for tx in req.transactions if tx.get("type") == "income")
    total_expenses = sum(float(tx.get("amount", 0)) for tx in req.transactions if tx.get("type") == "expense")

    cat_expenses = {}
    for tx in req.transactions:
        if tx.get("type") == "expense":
            cat = tx.get("category", "Other")
            cat_expenses[cat] = cat_expenses.get(cat, 0.0) + float(tx.get("amount", 0))

    health_res = await calculateFinancialHealthScore(
        total_income=total_income,
        total_expenses=total_expenses,
        budgets=req.budgets,
        category_expenses=cat_expenses,
        historical_months=[]
    )
    return health_res
