import io
import re
from typing import List, Dict, Any

def extract_merchant_name(description: str) -> str:
    """Extract clean merchant name from raw bank statement narrations."""
    if not description:
        return "Bank Transaction"
    
    desc_upper = description.upper()
    
    # Common Known Merchants Mapping
    merchants_map = {
        "SWIGGY": "Swiggy",
        "ZOMATO": "Zomato",
        "AMAZON": "Amazon",
        "FLIPKART": "Flipkart",
        "UBER": "Uber",
        "OLA": "Ola",
        "BLINKIT": "Blinkit",
        "ZEPTO": "Zepto",
        "DMART": "DMart",
        "BIGBASKET": "BigBasket",
        "BESCOM": "BESCOM",
        "TATA POWER": "Tata Power",
        "JIO": "Reliance Jio",
        "AIRTEL": "Airtel",
        "NETFLIX": "Netflix",
        "SPOTIFY": "Spotify",
        "EMPLOYER": "Employer Corp",
        "SALARY": "Employer Corp",
        "LANDLORD": "Landlord Rent",
        "RENT": "Landlord Rent",
        "SHELL": "Shell Fuel",
        "HPCL": "HPCL Petrol",
        "BPCL": "BPCL Petrol",
        "PAYTM": "Paytm",
        "PHONEPE": "PhonePe",
        "GOOGLE PAY": "Google Pay",
        "GPAY": "Google Pay",
        "CRED": "CRED",
    }
    
    for key, name in merchants_map.items():
        if key in desc_upper:
            return name
            
    # Clean noise prefix like UPI/DR/12345/ or POS/
    cleaned = re.sub(r'^(UPI|POS|NEFT|RTGS|IMPS|CHQ|ACH|ATM|INB|NFT)[/-]\w+[\s/-]*', '', description, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r'[0-9]{6,}', '', cleaned).strip()
    
    if len(cleaned) > 2:
        return cleaned[:25].title()
    return description[:25].title()

def extract_tables_from_pdf(pdf_bytes: bytes) -> List[Dict[str, Any]]:
    """Extract transactions from PDF table grids using pdfplumber."""
    txs = []
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                tables = page.extract_tables()
                for table in tables:
                    if not table or len(table) < 2:
                        continue
                    
                    # Find header row
                    header = [str(cell or "").strip().lower() for cell in table[0]]
                    
                    date_col = next((i for i, h in enumerate(header) if "date" in h), -1)
                    desc_col = next((i for i, h in enumerate(header) if any(k in h for k in ["narration", "description", "particular", "details", "remark"])), -1)
                    debit_col = next((i for i, h in enumerate(header) if any(k in h for k in ["withdrawal", "debit", "dr"])), -1)
                    credit_col = next((i for i, h in enumerate(header) if any(k in h for k in ["deposit", "credit", "cr"])), -1)
                    amount_col = next((i for i, h in enumerate(header) if "amount" in h and "balance" not in h), -1)
                    
                    if date_col == -1 or (debit_col == -1 and credit_col == -1 and amount_col == -1):
                        continue
                    
                    for row in table[1:]:
                        if not row or len(row) <= date_col:
                            continue
                        
                        date_val = str(row[date_col] or "").strip()
                        if not date_val or not re.search(r'\d', date_val):
                            continue
                        
                        desc_val = str(row[desc_col] or "").strip() if desc_col != -1 and len(row) > desc_col else "Bank Statement Transaction"
                        
                        amount = 0.0
                        tx_type = "expense"
                        
                        def parse_float(val: str) -> float:
                            if not val:
                                return 0.0
                            cleaned = re.sub(r'[^\d\.]', '', val.replace(',', ''))
                            try:
                                return float(cleaned)
                            except ValueError:
                                return 0.0

                        if debit_col != -1 and len(row) > debit_col and parse_float(str(row[debit_col])) > 0:
                            amount = parse_float(str(row[debit_col]))
                            tx_type = "expense"
                        elif credit_col != -1 and len(row) > credit_col and parse_float(str(row[credit_col])) > 0:
                            amount = parse_float(str(row[credit_col]))
                            tx_type = "income"
                        elif amount_col != -1 and len(row) > amount_col:
                            amt_raw = str(row[amount_col] or "")
                            amount = parse_float(amt_raw)
                            tx_type = "income" if any(w in amt_raw.lower() or w in desc_val.lower() for w in ["cr", "credit", "deposit", "refund", "salary"]) else "expense"

                        if amount > 0:
                            txs.append({
                                "raw_date": date_val,
                                "description": desc_val,
                                "amount": amount,
                                "type": tx_type,
                                "merchant": extract_merchant_name(desc_val)
                            })
    except Exception as e:
        print(f"pdfplumber table extraction notice: {e}")
    return txs

def extractTextFromPdfBytes(pdf_bytes: bytes) -> str:
    full_text = []
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                txt = page.extract_text(layout=True) or page.extract_text()
                if txt:
                    full_text.append(txt)
    except Exception as e:
        print(f"pdfplumber extraction notice: {e}")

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
    # 1. Try structured table extraction first
    table_txs = extract_tables_from_pdf(pdf_bytes)
    if table_txs and len(table_txs) > 0:
        return table_txs

    # 2. Line text extraction & regex matching
    text = extractTextFromPdfBytes(pdf_bytes)
    if not text or not text.strip():
        return []

    lines = text.split("\n")
    transactions = []

    # Supported date formats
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

                val_raw = amounts[0].replace(",", "")
                try:
                    main_amount = float(val_raw)
                except ValueError:
                    continue

                is_credit = any(word in line_str.lower() for word in ["cr", "credit", "deposit", "refund", "salary", "by ", "neft cr", "upi/cr"])
                is_debit = any(word in line_str.lower() for word in ["dr", "debit", "withdrawal", "payment", "paid", "to ", "pos", "upi/dr"])

                tx_type = "income" if (is_credit or main_amount < 0) and not is_debit else ("income" if main_amount < 0 and is_credit else "expense")

                transactions.append({
                    "raw_date": date_str,
                    "description": desc if len(desc) > 2 else "Bank Statement Transaction",
                    "amount": abs(main_amount),
                    "type": tx_type,
                    "merchant": extract_merchant_name(desc)
                })

    # Generic fallback if regex matching yielded 0 rows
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
                            "merchant": extract_merchant_name(desc_clean)
                        })
                except ValueError:
                    pass

    return transactions
