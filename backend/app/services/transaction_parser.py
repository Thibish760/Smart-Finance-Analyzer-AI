from datetime import datetime
from typing import List, Dict, Any

def normalizeDate(raw_date: str) -> str:
    if not raw_date:
        return datetime.now().strftime("%Y-%m-%d")
    
    cleaned = raw_date.strip()
    date_formats = [
        "%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%m/%d/%Y",
        "%d %b %Y", "%d %B %Y", "%Y/%m/%d", "%d.%m.%Y"
    ]

    for fmt in date_formats:
        try:
            dt = datetime.strptime(cleaned, fmt)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            continue

    return datetime.now().strftime("%Y-%m-%d")

def normalizeTransactions(raw_transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    normalized = []
    seen = set()

    for tx in raw_transactions:
        date_str = normalizeDate(tx.get("raw_date", ""))
        desc = tx.get("description", "").strip()
        amount = round(abs(float(tx.get("amount", 0.0))), 2)
        tx_type = tx.get("type", "expense")

        if amount <= 0 or not desc:
            continue

        # Simple deduplication key
        dedup_key = (date_str, desc[:25].lower(), amount, tx_type)
        if dedup_key in seen:
            continue
        seen.add(dedup_key)

        normalized.append({
            "date": date_str,
            "description": desc,
            "merchant": tx.get("merchant", ""),
            "category": tx.get("category", "Other"),
            "type": tx_type,
            "amount": amount,
            "payment_method": "Bank Transfer"
        })

    return normalized
