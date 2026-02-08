# 🔐 Suvidha Admin Access Guide

## Admin Credentials
- **Username:** `admin`
- **Password:** `admin123`

---

## 📱 Option 1: Use Python Admin Tool (Recommended)

### Run the interactive admin panel:
```bash
python3 /app/admin_panel.py
```

### Features:
✅ Login with admin credentials
✅ View all loans with status
✅ View detailed loan info (KYC, Bank, Contacts)
✅ Approve/Reject loans
✅ Mark as disbursed/repaid
✅ View all users
✅ User-friendly menu interface

---

## 💻 Option 2: Use Bash Script

### Run the command-line admin tool:
```bash
bash /app/admin_cli.sh
```

Interactive menu for all admin operations.

---

## 🔌 Option 3: Direct API Calls

### Base URL
```
https://suvidha-loans.preview.emergentagent.com/api
```

### 1. Admin Login
```bash
curl -X POST https://suvidha-loans.preview.emergentagent.com/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 2. View All Loans
```bash
curl https://suvidha-loans.preview.emergentagent.com/api/admin/loans
```

### 3. View Specific Loan (with KYC, Bank, Contacts)
```bash
curl https://suvidha-loans.preview.emergentagent.com/api/admin/loan/{LOAN_ID}
```

### 4. Approve Loan
```bash
curl -X POST https://suvidha-loans.preview.emergentagent.com/api/admin/loan/update-status \
  -H "Content-Type: application/json" \
  -d '{"loan_id":"LOAN_ID","status":"approved"}'
```

### 5. Reject Loan
```bash
curl -X POST https://suvidha-loans.preview.emergentagent.com/api/admin/loan/update-status \
  -H "Content-Type: application/json" \
  -d '{"loan_id":"LOAN_ID","status":"rejected"}'
```

### 6. Mark as Disbursed
```bash
curl -X POST https://suvidha-loans.preview.emergentagent.com/api/admin/loan/update-status \
  -H "Content-Type: application/json" \
  -d '{"loan_id":"LOAN_ID","status":"disbursed"}'
```

### 7. Mark as Repaid
```bash
curl -X POST https://suvidha-loans.preview.emergentagent.com/api/admin/loan/update-status \
  -H "Content-Type: application/json" \
  -d '{"loan_id":"LOAN_ID","status":"repaid"}'
```

### 8. Mark as Overdue
```bash
curl -X POST https://suvidha-loans.preview.emergentagent.com/api/admin/loan/update-status \
  -H "Content-Type: application/json" \
  -d '{"loan_id":"LOAN_ID","status":"overdue"}'
```

### 9. View All Users
```bash
curl https://suvidha-loans.preview.emergentagent.com/api/admin/users
```

---

## 📊 Loan Status Workflow

```
PENDING → APPROVED → DISBURSED → REPAID
   ↓
REJECTED

DISBURSED → OVERDUE (if not repaid on time)
```

---

## 🔍 What You Can See in Loan Details:

- **Loan Info:** Amount, tenure, interest, total repayment
- **User Info:** Name, mobile, registration date
- **KYC Documents:** Aadhaar, PAN, Selfie (base64 images)
- **Bank Details:** Account number, IFSC, bank name
- **Contacts List:** All uploaded contacts with phone numbers
- **Loan Status:** Current status and timestamps

---

## 🌐 Option 4: Admin Web Panel (Future)

The admin web panel is built at `/app/admin/dist/` but needs to be deployed separately. For now, use the Python tool or API calls above.

To deploy admin panel locally:
```bash
cd /app/admin
npm run dev
# Opens on http://localhost:5173
```

---

## 📝 Quick Start Example

1. **Login:**
   ```bash
   python3 /app/admin_panel.py
   ```
   Enter: `admin` / `admin123`

2. **View all loans** (Option 1)

3. **Copy a Loan ID** from the list

4. **View details** (Option 2) → Enter Loan ID

5. **Approve loan** (Option 3) → Enter Loan ID

6. **Mark as disbursed** (Option 5) → Enter Loan ID

7. **Mark as repaid** (Option 6) → Enter Loan ID

---

## 🎯 Admin Tools Location

- Python Tool: `/app/admin_panel.py`
- Bash Script: `/app/admin_cli.sh`
- Web Panel (built): `/app/admin/dist/`
- This Guide: `/app/ADMIN_ACCESS_GUIDE.md`

---

## 💡 Tips

- Always check loan details before approving
- Verify KYC documents (Aadhaar, PAN, Selfie)
- Check contacts uploaded (mandatory)
- Verify bank details are correct
- Mark as disbursed only after actual transfer
- Mark as repaid only after receiving payment

---

**Admin APIs are fully tested and working!** ✅
