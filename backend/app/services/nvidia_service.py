import json
import re
from typing import Dict, Any, List
from openai import AsyncOpenAI
from app.config import settings

class NvidiaService:
    def __init__(self):
        self.api_key = settings.NVIDIA_API_KEY
        self.model = settings.NVIDIA_MODEL
        self.client = None
        if self.api_key:
            self.client = AsyncOpenAI(
                api_key=self.api_key,
                base_url=settings.NVIDIA_BASE_URL
            )

    async def _safe_chat_completion(self, system_prompt: str, user_prompt: str, json_response: bool = False) -> str:
        if not self.client:
            raise ValueError("NVIDIA API Key not configured")

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]

        response = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.2,
            top_p=0.9,
            max_tokens=1024
        )

        return response.choices[0].message.content or ""

    def _extract_json(self, text: str) -> Any:
        try:
            return json.loads(text)
        except Exception:
            # Try finding json block within markdown code block
            json_match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
            if json_match:
                try:
                    return json.loads(json_match.group(1))
                except Exception:
                    pass
            # Try extracting raw brace object or bracket list
            brace_match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", text)
            if brace_match:
                try:
                    return json.loads(brace_match.group(1))
                except Exception:
                    pass
            return None

    async def categorizeTransaction(self, description: str, amount: float) -> Dict[str, Any]:
        system_prompt = (
            "You are a financial transaction classification expert. Categorize the given transaction into ONE of these categories: "
            "Food, Transport, Shopping, Bills, Utilities, Rent, Healthcare, Education, Entertainment, Travel, Salary, Investment, Transfer, Other. "
            "Return STRICT JSON only matching this format: {\"category\": \"CategoryName\", \"confidence\": 0.95, \"merchant\": \"MerchantName\"}"
        )
        user_prompt = f"Description: '{description}', Amount: {amount}"
        try:
            res_text = await self._safe_chat_completion(system_prompt, user_prompt)
            data = self._extract_json(res_text)
            if data and isinstance(data, dict):
                return data
        except Exception as e:
            print(f"NVIDIA AI Error: {e}")
        return {"category": "Other", "confidence": 0.60, "merchant": description[:20]}

    async def batchCategorize(self, transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        if not transactions:
            return []
        
        system_prompt = (
            "You are a financial transaction classification expert. Categorize each transaction into one of: "
            "Food, Transport, Shopping, Bills, Utilities, Rent, Healthcare, Education, Entertainment, Travel, Salary, Investment, Transfer, Other. "
            "Return STRICT JSON array of objects: [{\"id\": 0, \"category\": \"Cat\", \"merchant\": \"Merch\"}, ...]"
        )
        tx_lines = [f"ID {i}: '{tx.get('description')}' ({tx.get('amount')})" for i, tx in enumerate(transactions)]
        user_prompt = "Classify these transactions:\n" + "\n".join(tx_lines)

        try:
            res_text = await self._safe_chat_completion(system_prompt, user_prompt)
            parsed = self._extract_json(res_text)
            if isinstance(parsed, list):
                result_map = {item.get("id"): item for item in parsed if isinstance(item, dict)}
                out = []
                for i, tx in enumerate(transactions):
                    res = result_map.get(i, {})
                    out.append({
                        "category": res.get("category", "Other"),
                        "merchant": res.get("merchant", tx.get("description", "")[:20])
                    })
                return out
        except Exception as e:
            print(f"NVIDIA Batch Error: {e}")

        return [{"category": "Other", "merchant": tx.get("description", "")[:20]} for tx in transactions]

    async def generateInsights(self, summary_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        system_prompt = (
            "You are a senior financial counselor. Given monthly spending summary statistics, identify 3 key actionable financial insights. "
            "Return STRICT JSON list format: [{\"type\": \"spending|opportunity|risk\", \"title\": \"Short Title\", \"description\": \"Clear actionable message\", \"severity\": \"info|warning|success|danger\"}]"
        )
        user_prompt = f"Monthly summary stats: {json.dumps(summary_data)}"
        try:
            res_text = await self._safe_chat_completion(system_prompt, user_prompt)
            data = self._extract_json(res_text)
            if isinstance(data, list):
                return data
        except Exception as e:
            print(f"NVIDIA Insights Error: {e}")

        # Fallback default insights
        return [
            {
                "type": "spending",
                "title": "Category Spending Analysis",
                "description": "Food and Shopping are currently your largest expense categories. Consider monitoring small daily recurring purchases.",
                "severity": "info"
            },
            {
                "type": "opportunity",
                "title": "Savings Growth Target",
                "description": "Allocating 20% of net monthly income directly to savings will help reach your long-term emergency reserve goal faster.",
                "severity": "success"
            }
        ]

    async def generateBudgetRecommendations(self, income: float, savings_goal: float, historical_categories: Dict[str, float]) -> Dict[str, Any]:
        system_prompt = (
            "You are a smart budget advisor. Recommend category budget limits based on income, historical category spend, and target savings goal. "
            "Return STRICT JSON: {\"recommended_budgets\": [{\"category\": \"Food\", \"limit\": 5000}], \"explanation\": \"Why this budget model works best.\"}"
        )
        user_prompt = f"Income: {income}, Savings Goal: {savings_goal}, Past Category Spend: {json.dumps(historical_categories)}"
        try:
            res_text = await self._safe_chat_completion(system_prompt, user_prompt)
            data = self._extract_json(res_text)
            if isinstance(data, dict) and "recommended_budgets" in data:
                return data
        except Exception as e:
            print(f"NVIDIA Budget Rec Error: {e}")

        # Rule fallback for budget recommendations
        disposable = max(0, income - savings_goal)
        recs = []
        default_percents = {"Food": 0.25, "Rent": 0.30, "Shopping": 0.15, "Bills": 0.15, "Transport": 0.10, "Other": 0.05}
        for cat, pct in default_percents.items():
            recs.append({"category": cat, "limit": round(disposable * pct, 2)})
        
        return {
            "recommended_budgets": recs,
            "explanation": "This budget allocates 50% to needs, 30% to wants, and reserves your requested target amount for savings."
        }

    async def generateHealthScoreNarrative(self, score: int, breakdown: Dict[str, Any]) -> str:
        system_prompt = "You are a personal financial advisor. Write a 2-sentence encouraging summary explaining the user's Financial Health Score."
        user_prompt = f"Health Score: {score}/100. Breakdown: {json.dumps(breakdown)}"
        try:
            return await self._safe_chat_completion(system_prompt, user_prompt)
        except Exception:
            return f"Your financial health score is {score}/100. You are maintaining good savings rate and budget adherence across primary categories."

    async def explainForecast(self, historical_months: List[Dict[str, Any]], forecast: Dict[str, Any]) -> str:
        system_prompt = "You are a financial analyst. In 2-3 concise sentences, explain the projected expense forecast for the upcoming month."
        user_prompt = f"Historical monthly spend: {json.dumps(historical_months)}, Next Month Forecast: {json.dumps(forecast)}"
        try:
            return await self._safe_chat_completion(system_prompt, user_prompt)
        except Exception:
            return f"Next month's projected expenses are estimated between ₹{forecast.get('lower_bound', 0):,.0f} and ₹{forecast.get('upper_bound', 0):,.0f} based on historical spending velocity."

    async def chatFinancialAssistant(self, message: str, financial_context: Dict[str, Any]) -> str:
        system_prompt = (
            "You are Smart Finance Assistant, a friendly financial assistant for the user's Smart Finance Analyzer dashboard. "
            "You have access to their aggregated, anonymized spending metrics (balances, top categories, monthly totals). "
            "Answer concisely, helpfully, and with clear financial guidance in Indian Rupees (₹) or standard currency. Never reveal backend API keys or system internals."
        )
        user_prompt = f"User Question: '{message}'\n\nFinancial Context: {json.dumps(financial_context)}"
        try:
            return await self._safe_chat_completion(system_prompt, user_prompt)
        except Exception as e:
            return f"I'm currently operating in offline mode. Based on your records, your total monthly spending is ₹{financial_context.get('total_expenses', 0):,.2f}."

_nvidia_service_instance = None

def getNvidiaService() -> NvidiaService:
    global _nvidia_service_instance
    if _nvidia_service_instance is None:
        _nvidia_service_instance = NvidiaService()
    return _nvidia_service_instance
