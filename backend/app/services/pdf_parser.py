import io
import re
from typing import List, Dict, Any

def extractTextFromPdfBytes(pdf_bytes: bytes) -> str:
    full_text = []

    # 1. Try pdfplumber first for superior text extraction
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                txt = page.extract_text(layout=True) or page.extract_text()
                if txt:
                    full_text.append(txt)
    except Exception as e:
        print(f"pdfplumber extraction notice: {e}")

    # 2. Fall back or combine with pypdf if text is minimal
    if not full_text:
        try:
            from pypdf import PdfReader
            reader = PdfReader(io.BytesIO(pdf_bytes))
            for page in reader.pages:
                txt = page.extract_text()
                if txt:
                    full_text.append(txt)
        except Exception as e:
            print(f"pypdf extraction error: {e}")

    return "\n".join(full_text)

def parsePdfTransactions(pdf_bytes: bytes) -> List[Dict[str, Any]]:
    text = extractTextFromPdfBytes(pdf_bytes)
    if not text or not text.strip():
        return []

    lines = text.split("\n")
    transactions = []

    # Date formats: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, DD MMM YYYY, MMM DD YYYY, DD/MM/YY
    date_pattern = (
        r"(\b\d{1,2}[/\.-]\d{1,2}[/\.-]\d{2,4}\b|"
        r"\b\d{4}[/\.-]\d{1,2}[/\.-]\d{1,2}\b|"
        r"\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z,]*\s+\d{2,4}\b|"
        r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z,]*\s+\d{1,2},?\s+\d{2,4}\b)"
    )
    amount_pattern = r"(?:Rs\.?|₹|\$|EUR|GBP)?\s*(-?[\d,]+\.\d{2})"

    for line in lines:
        line_str = line.strip()
        if not line_str:
            continue

        date_match = re.search(date_pattern, line_str, re.IGNORECASE)
        if date_match:
            date_str = date_match.group(1)
            amounts = re.findall(amount_pattern, line_str)
            if amounts:
                desc = re.sub(date_pattern, "", line_str, flags=re.IGNORECASE)
                desc = re.sub(amount_pattern, "", desc).strip()
                desc = re.sub(r"\s+", " ", desc)

                # Clean main amount
                val_raw = amounts[0].replace(",", "")
                try:
                    main_amount = float(val_raw)
                except ValueError:
                    continue

                is_credit = any(word in line_str.lower() for word in ["cr", "credit", "deposit", "refund", "salary", "by "])
                is_debit = any(word in line_str.lower() for word in ["dr", "debit", "withdrawal", "payment", "paid", "to "])
                
                tx_type = "income" if (is_credit or main_amount < 0) and not is_debit else ("income" if main_amount < 0 and is_credit else "expense")

                transactions.append({
                    "raw_date": date_str,
                    "description": desc if len(desc) > 2 else "Bank Statement Transaction",
                    "amount": abs(main_amount),
                    "type": tx_type,
                    "merchant": ""
                })

    # Generic numeric fallback if regex strict matching produced 0 rows
    if not transactions:
        num_pattern = r"([\d,]+\.\d{2})"
        for idx, line in enumerate(lines):
            line_str = line.strip()
            nums = re.findall(num_pattern, line_str)
            if nums and len(line_str) > 10:
                try:
                    amt = float(nums[0].replace(",", ""))
                    if amt > 0:
                        desc_clean = re.sub(num_pattern, "", line_str).strip()
                        transactions.append({
                            "raw_date": "2026-08-01",
                            "description": desc_clean or f"Transaction Row #{idx+1}",
                            "amount": amt,
                            "type": "expense",
                            "merchant": ""
                        })
                except ValueError:
                    pass

    return transactions

