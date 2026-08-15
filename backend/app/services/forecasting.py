import math
from datetime import datetime, timedelta
from typing import List, Dict, Any
from app.services.nvidia_service import getNvidiaService

async def generateExpenseForecast(transactions: List[Dict[str, Any]]) -> Dict[str, Any]:
    if not transactions:
        now = datetime.now()
        next_month = (now.replace(day=28) + timedelta(days=4)).strftime("%Y-%m")
        return {
            "month_year": next_month,
            "predicted_expenses": 25000.0,
            "lower_bound": 22000.0,
            "upper_bound": 28000.0,
            "confidence": "Moderate",
            "historical_trend": [],
            "ai_explanation": "Insufficient historical statements. Default baseline estimate calculated."
        }

    # Filter expense transactions and extract monthly totals
    monthly_totals: Dict[str, float] = {}
    for tx in transactions:
        if tx.get("type") == "expense":
            raw_date = str(tx.get("date") or tx.get("raw_date") or "")
            amt = float(tx.get("amount") or 0.0)
            
            # Extract YYYY-MM
            month_year = ""
            if len(raw_date) >= 7 and raw_date[4] in ["-", "/"]:
                month_year = raw_date[:7].replace("/", "-")
            elif len(raw_date) >= 10:
                month_year = raw_date[:7]
            else:
                month_year = datetime.now().strftime("%Y-%m")
            
            monthly_totals[month_year] = monthly_totals.get(month_year, 0.0) + amt

    if not monthly_totals:
        now = datetime.now()
        next_month = (now.replace(day=28) + timedelta(days=4)).strftime("%Y-%m")
        return {
            "month_year": next_month,
            "predicted_expenses": 0.0,
            "lower_bound": 0.0,
            "upper_bound": 0.0,
            "confidence": "Low",
            "historical_trend": [],
            "ai_explanation": "No expense records found to generate trend prediction."
        }

    sorted_months = sorted(monthly_totals.keys())
    monthly_records = [{"month_year": m, "amount": round(monthly_totals[m], 2)} for m in sorted_months]
    amounts = [monthly_totals[m] for m in sorted_months]
    num_months = len(amounts)

    if num_months == 1:
        single_val = amounts[0]
        predicted = round(single_val * 1.05, 2)
        lower = round(predicted * 0.90, 2)
        upper = round(predicted * 1.10, 2)
        confidence = "Low"
    else:
        # Standard linear regression
        mean_x = (num_months - 1) / 2.0
        mean_y = sum(amounts) / num_months

        num = sum((i - mean_x) * (y - mean_y) for i, y in enumerate(amounts))
        den = sum((i - mean_x) ** 2 for i in range(num_months))

        slope = num / den if den != 0 else 0.0
        intercept = mean_y - slope * mean_x

        predicted = max(0.0, slope * num_months + intercept)
        variance = sum((y - mean_y) ** 2 for y in amounts) / num_months
        std_dev = math.sqrt(variance)

        lower = round(max(0.0, predicted - 1.2 * std_dev), 2)
        upper = round(predicted + 1.2 * std_dev, 2)
        predicted = round(predicted, 2)

        coef_var = std_dev / (mean_y + 1e-5)
        if coef_var < 0.15:
            confidence = "High"
        elif coef_var < 0.35:
            confidence = "Moderate"
        else:
            confidence = "Low"

    last_month_str = sorted_months[-1]
    try:
        last_date = datetime.strptime(last_month_str + "-01", "%Y-%m-%d")
        next_month_str = (last_date.replace(day=28) + timedelta(days=4)).strftime("%Y-%m")
    except Exception:
        next_month_str = datetime.now().strftime("%Y-%m")

    forecast_res = {
        "month_year": next_month_str,
        "predicted_expenses": predicted,
        "lower_bound": lower,
        "upper_bound": upper,
        "confidence": confidence,
        "historical_trend": monthly_records
    }

    nvidia_svc = getNvidiaService()
    ai_narrative = await nvidia_svc.explainForecast(monthly_records, forecast_res)
    forecast_res["ai_explanation"] = ai_narrative

    return forecast_res

