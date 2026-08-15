from typing import List, Dict, Any
from app.services.nvidia_service import getNvidiaService

async def calculateFinancialHealthScore(
    total_income: float,
    total_expenses: float,
    budgets: List[Dict[str, Any]],
    category_expenses: Dict[str, float],
    historical_months: List[Dict[str, Any]]
) -> Dict[str, Any]:

    # 1. Savings Rate (30 pts max)
    savings_rate = 0.0
    savings_score = 0.0
    if total_income > 0:
        savings_rate = max(0.0, (total_income - total_expenses) / total_income)
        if savings_rate >= 0.30:
            savings_score = 30.0
        elif savings_rate >= 0.20:
            savings_score = 25.0
        elif savings_rate >= 0.10:
            savings_score = 18.0
        elif savings_rate > 0:
            savings_score = 10.0
        else:
            savings_score = 0.0

    # 2. Budget Adherence (30 pts max)
    budget_score = 30.0
    within_budget_count = 0
    total_budgets = len(budgets)
    if total_budgets > 0:
        for b in budgets:
            cat = b.get("category", "")
            limit = float(b.get("monthly_limit", 0))
            spent = float(category_expenses.get(cat, 0.0))
            if limit > 0 and spent <= limit:
                within_budget_count += 1
        adherence_ratio = within_budget_count / total_budgets
        budget_score = round(adherence_ratio * 30.0, 1)

    # 3. Expense Trend Stability (20 pts max)
    trend_score = 15.0
    if len(historical_months) >= 2:
        last_month_exp = float(historical_months[-1].get("amount", 0))
        prev_month_exp = float(historical_months[-2].get("amount", 0))
        if prev_month_exp > 0:
            growth = (last_month_exp - prev_month_exp) / prev_month_exp
            if growth <= 0:
                trend_score = 20.0
            elif growth <= 0.10:
                trend_score = 16.0
            elif growth <= 0.25:
                trend_score = 10.0
            else:
                trend_score = 5.0

    # 4. Emergency Buffer Ratio (20 pts max)
    buffer_score = 10.0
    net_savings = max(0.0, total_income - total_expenses)
    avg_monthly_exp = total_expenses if total_expenses > 0 else 1.0
    buffer_months = net_savings / avg_monthly_exp
    if buffer_months >= 0.5:
        buffer_score = 20.0
    elif buffer_months >= 0.25:
        buffer_score = 15.0
    elif buffer_months > 0:
        buffer_score = 10.0
    else:
        buffer_score = 0.0

    total_score = min(100, int(round(savings_score + budget_score + trend_score + buffer_score)))

    breakdown = {
        "savings_rate_pct": round(savings_rate * 100, 1),
        "savings_score": savings_score,
        "budget_adherence_score": budget_score,
        "expense_trend_score": trend_score,
        "emergency_buffer_score": buffer_score,
        "budgets_on_track": within_budget_count,
        "total_budgets": total_budgets
    }

    # Nemotron AI Narrative Explanation
    nvidia_svc = getNvidiaService()
    narrative = await nvidia_svc.generateHealthScoreNarrative(total_score, breakdown)

    return {
        "score": total_score,
        "breakdown": breakdown,
        "ai_explanation": narrative
    }
