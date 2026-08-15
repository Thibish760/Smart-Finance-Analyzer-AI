import re
from typing import Dict, Any, List
from app.services.nvidia_service import getNvidiaService

# Merchant rule registry
MERCHANT_RULES = [
    (r"(?i)\b(swiggy|zomato|dominos|kfc|mcdonalds|starbucks|dunkin|eatfit|subway|restaurant|cafe|bakery|food)\b", "Food", "Food & Dining"),
    (r"(?i)\b(uber|ola|rapido|petrol|fuel|hpcl|bpcl|iocl|shell|metro|irctc|redbus|flight|indigo|airindia)\b", "Transport", "Travel & Fuel"),
    (r"(?i)\b(amazon|flipkart|myntra|ajio|zara|hm|uniqlo|dmart|supermarket|bazaar|croma|reliance|retail)\b", "Shopping", "Retail & Shopping"),
    (r"(?i)\b(electricity|water|bescom|tsspdcl|tatapower|airtel|jio|vodafone|vi|broadband|recharge|bill)\b", "Bills", "Utilities & Bills"),
    (r"(?i)\b(netflix|spotify|prime|youtube|hbo|hotstar|bookmyshow|pvr|inox|cinema|game|playstation|steam)\b", "Entertainment", "Subscriptions & Media"),
    (r"(?i)\b(rent|landlord|housing|society|maintenance)\b", "Rent", "Housing Rent"),
    (r"(?i)\b(pharmeasy|apollo|netmeds|hospital|clinic|doctor|pharmacy|medplus|lab|health)\b", "Healthcare", "Medical & Health"),
    (r"(?i)\b(salary|payroll|stipend|employer|wages|bonus|reimbursement)\b", "Salary", "Income Payroll"),
    (r"(?i)\b(zerodha|groww|upstox|mutual fund|sip|nps|ppf|stock|investment|coin)\b", "Investment", "Savings & Investments"),
    (r"(?i)\b(udemy|coursera|edx|college|school|tuition|books|university)\b", "Education", "Learning & Education"),
    (r"(?i)\b(hotel|airbnb|makemytrip|goibibo|resort|vacation|trip)\b", "Travel", "Vacation & Lodging"),
]

def categorizeWithRules(description: str, merchant: str = "") -> Dict[str, Any] | None:
    text = f"{merchant} {description}"
    for pattern, category, matched_merchant in MERCHANT_RULES:
        if re.search(pattern, text):
            # Extract possible merchant clean name if found
            match = re.search(pattern, text)
            found_merchant = match.group(0).title() if match else matched_merchant
            return {
                "category": category,
                "confidence": 0.98,
                "merchant": merchant if merchant else found_merchant,
                "source": "rule_engine"
            }
    return None

async def categorizeTransaction(description: str, merchant: str = "", amount: float = 0.0, tx_type: str = "expense") -> Dict[str, Any]:
    # Rule engine check first
    rule_res = categorizeWithRules(description, merchant)
    if rule_res:
        return rule_res

    # Income override rule
    if tx_type == "income" and ("salary" in description.lower() or "payroll" in description.lower()):
        return {"category": "Salary", "confidence": 0.99, "merchant": merchant or "Employer", "source": "rule_engine"}
    elif tx_type == "income":
        return {"category": "Income", "confidence": 0.95, "merchant": merchant or "Source", "source": "rule_engine"}

    # Nemotron AI Fallback
    nvidia_svc = getNvidiaService()
    try:
        ai_res = await nvidia_svc.categorizeTransaction(description=description, amount=amount)
        if ai_res and "category" in ai_res:
            return {
                "category": ai_res.get("category", "Other"),
                "confidence": ai_res.get("confidence", 0.85),
                "merchant": ai_res.get("merchant", merchant or description[:20]),
                "source": "nemotron_ai"
            }
    except Exception as e:
        print(f"Error calling Nemotron AI for categorization: {e}")

    # Fallback default
    return {
        "category": "Other",
        "confidence": 0.50,
        "merchant": merchant or description[:20],
        "source": "fallback"
    }

async def batchCategorizeTransactions(transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    categorized = []
    ambiguous_batch = []
    ambiguous_indices = []

    for idx, tx in enumerate(transactions):
        desc = tx.get("description", "")
        merch = tx.get("merchant", "")
        tx_type = tx.get("type", "expense")
        amount = float(tx.get("amount", 0.0))

        rule_res = categorizeWithRules(desc, merch)
        if rule_res:
            tx_copy = dict(tx)
            tx_copy["category"] = rule_res["category"]
            tx_copy["merchant"] = rule_res["merchant"]
            categorized.append(tx_copy)
        elif tx_type == "income":
            tx_copy = dict(tx)
            tx_copy["category"] = "Salary" if "salary" in desc.lower() else "Income"
            tx_copy["merchant"] = merch or "Deposit"
            categorized.append(tx_copy)
        else:
            ambiguous_batch.append(tx)
            ambiguous_indices.append(idx)
            categorized.append(None) # placeholder

    if ambiguous_batch:
        nvidia_svc = getNvidiaService()
        ai_results = await nvidia_svc.batchCategorize(ambiguous_batch)
        for i, res in zip(ambiguous_indices, ai_results):
            tx_copy = dict(transactions[i])
            tx_copy["category"] = res.get("category", "Other")
            tx_copy["merchant"] = res.get("merchant", tx_copy.get("description", "")[:20])
            categorized[i] = tx_copy

    return categorized
