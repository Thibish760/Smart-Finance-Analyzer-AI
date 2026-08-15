from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List, Dict, Any
from pydantic import BaseModel

from app.services.pdf_parser import parsePdfTransactions
from app.services.csv_parser import parseCsvTransactions
from app.services.transaction_parser import normalizeTransactions
from app.services.categorization import batchCategorizeTransactions

router = APIRouter(prefix="/api/statements", tags=["statements"])

class ConfirmTransactionsRequest(BaseModel):
    user_id: str
    filename: str
    transactions: List[Dict[str, Any]]

@router.post("/parse")
async def parseStatement(file: UploadFile = File(...)):
    filename = file.filename or "statement"
    content = await file.read()

    if filename.lower().endswith(".pdf"):
        raw_txs = parsePdfTransactions(content)
    elif filename.lower().endswith(".csv") or filename.lower().endswith(".txt"):
        raw_txs = parseCsvTransactions(content)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF or CSV.")

    if not raw_txs:
        raise HTTPException(status_code=422, detail="No readable transaction records found in statement.")

    # 1. Normalize dates, amounts, credit/debit
    normalized = normalizeTransactions(raw_txs)

    # 2. Pre-categorize with merchant rules & AI fallback
    categorized = await batchCategorizeTransactions(normalized)

    return {
        "filename": filename,
        "raw_count": len(raw_txs),
        "extracted_count": len(categorized),
        "transactions": categorized
    }
