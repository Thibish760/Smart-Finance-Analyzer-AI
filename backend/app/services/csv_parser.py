import io
import csv
from typing import List, Dict, Any

def parseCsvTransactions(csv_bytes: bytes) -> List[Dict[str, Any]]:
    # Decode CSV content with auto encoding fallback
    text_content = None
    for encoding in ['utf-8-sig', 'utf-8', 'latin1', 'iso-8859-1', 'cp1252']:
        try:
            text_content = csv_bytes.decode(encoding)
            break
        except Exception:
            continue

    if not text_content:
        return []

    lines = [line for line in text_content.splitlines() if line.strip()]
    if not lines:
        return []

    # Detect delimiter
    sample = "\n".join(lines[:10])
    delimiter = ','
    if '\t' in sample:
        delimiter = '\t'
    elif ';' in sample:
        delimiter = ';'

    reader = csv.reader(io.StringIO(text_content), delimiter=delimiter)
    rows = [r for r in reader if r and any(cell.strip() for cell in r)]

    if not rows or len(rows) < 2:
        return []

    headers = [str(cell).strip().lower() for cell in rows[0]]

    # Detect Date column index
    date_idx = -1
    for idx, h in enumerate(headers):
        if any(k in h for k in ['date', 'txn date', 'trans date', 'time', 'post date']):
            date_idx = idx
            break
    if date_idx == -1:
        date_idx = 0

    # Detect Description column index
    desc_idx = -1
    for idx, h in enumerate(headers):
        if any(k in h for k in ['desc', 'particular', 'narrative', 'details', 'remark', 'payee', 'transaction']):
            desc_idx = idx
            break
    if desc_idx == -1:
        desc_idx = 1 if len(headers) > 1 and date_idx != 1 else 0

    # Detect Debit / Credit / Amount columns
    debit_idx = next((i for i, h in enumerate(headers) if any(k in h for k in ['debit', 'dr', 'withdrawal', 'out'])), -1)
    credit_idx = next((i for i, h in enumerate(headers) if any(k in h for k in ['credit', 'cr', 'deposit', 'in'])), -1)
    amount_idx = next((i for i, h in enumerate(headers) if any(k in h for k in ['amount', 'txn amount', 'sum', 'val'])), -1)

    transactions = []
    for row in rows[1:]:
        if len(row) <= date_idx:
            continue
        raw_date = row[date_idx].strip()
        if not raw_date or raw_date.lower() in ['date', 'raw_date', 'nan', 'null']:
            continue

        desc = row[desc_idx].strip() if len(row) > desc_idx else "Bank Transaction"
        if not desc:
            desc = "Bank Transaction"

        amount = 0.0
        tx_type = "expense"

        def clean_val(v: str) -> float:
            cleaned = v.replace(',', '').replace('₹', '').replace('$', '').replace('Rs', '').strip()
            try:
                return abs(float(cleaned))
            except ValueError:
                return 0.0

        if debit_idx != -1 and len(row) > debit_idx and row[debit_idx].strip():
            val = clean_val(row[debit_idx])
            if val > 0:
                amount = val
                tx_type = "expense"
        elif credit_idx != -1 and len(row) > credit_idx and row[credit_idx].strip():
            val = clean_val(row[credit_idx])
            if val > 0:
                amount = val
                tx_type = "income"
        elif amount_idx != -1 and len(row) > amount_idx and row[amount_idx].strip():
            raw_str = row[amount_idx].strip()
            val = clean_val(raw_str)
            if val > 0:
                amount = val
                if '-' in raw_str or '(' in raw_str or 'dr' in raw_str.lower():
                    tx_type = "expense"
                elif 'cr' in raw_str.lower():
                    tx_type = "income"
                else:
                    tx_type = "income" if any(k in desc.lower() for k in ['salary', 'credit', 'refund', 'deposit', 'interest']) else "expense"

        if amount > 0:
            transactions.append({
                "raw_date": raw_date,
                "description": desc,
                "amount": amount,
                "type": tx_type,
                "merchant": ""
            })

    return transactions

