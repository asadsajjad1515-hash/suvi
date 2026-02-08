from fastapi import FastAPI, APIRouter, HTTPException, status
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper function to convert ObjectId to string
def serialize_doc(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

# Pydantic Models
class UserCreate(BaseModel):
    mobile: str
    name: str

class UserLogin(BaseModel):
    mobile: str

class User(BaseModel):
    id: str
    mobile: str
    name: str
    created_at: datetime

class LoanCreate(BaseModel):
    user_id: str
    amount: float
    tenure: int  # 30, 90, 180 days

class LoanResponse(BaseModel):
    id: str
    user_id: str
    amount: float
    tenure: int
    interest_rate: float
    interest_amount: float
    total_amount: float
    status: str  # pending, approved, rejected, disbursed, repaid, overdue
    applied_at: datetime
    approved_at: Optional[datetime] = None
    disbursed_at: Optional[datetime] = None
    due_date: Optional[datetime] = None
    repaid_at: Optional[datetime] = None

class KYCUpload(BaseModel):
    user_id: str
    aadhaar_image: str  # base64
    pan_image: str  # base64
    selfie_image: str  # base64

class BankDetailsCreate(BaseModel):
    user_id: str
    account_number: str
    ifsc: str
    bank_name: str

class ContactsUpload(BaseModel):
    user_id: str
    contacts: List[dict]

class AdminLogin(BaseModel):
    username: str
    password: str

class LoanStatusUpdate(BaseModel):
    loan_id: str
    status: str
    admin_notes: Optional[str] = None

# User APIs
@api_router.post("/auth/register")
async def register_user(user: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"mobile": user.mobile})
    if existing_user:
        return {"success": False, "message": "User already exists", "user": serialize_doc(existing_user)}
    
    user_doc = {
        "mobile": user.mobile,
        "name": user.name,
        "created_at": datetime.utcnow()
    }
    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = str(result.inserted_id)
    return {"success": True, "message": "User registered successfully", "user": serialize_doc(user_doc)}

@api_router.post("/auth/login")
async def login_user(user: UserLogin):
    user_doc = await db.users.find_one({"mobile": user.mobile})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    return {"success": True, "user": serialize_doc(user_doc)}

# Loan APIs
@api_router.post("/loans/apply")
async def apply_loan(loan: LoanCreate):
    # Check if user has pending/active loans
    active_loan = await db.loans.find_one({
        "user_id": loan.user_id,
        "status": {"$in": ["pending", "approved", "disbursed"]}
    })
    if active_loan:
        raise HTTPException(status_code=400, detail="You already have an active loan application")
    
    # MANDATORY: Check if contacts have been uploaded
    contacts = await db.contacts.find_one({"user_id": loan.user_id})
    if not contacts:
        raise HTTPException(
            status_code=400, 
            detail="Contacts permission required. Please upload your contacts before applying for a loan."
        )
    
    # Calculate interest
    interest_rate = 2.0  # 2% per month
    months = loan.tenure / 30
    interest_amount = (loan.amount * interest_rate * months) / 100
    total_amount = loan.amount + interest_amount
    
    loan_doc = {
        "user_id": loan.user_id,
        "amount": loan.amount,
        "tenure": loan.tenure,
        "interest_rate": interest_rate,
        "interest_amount": interest_amount,
        "total_amount": total_amount,
        "status": "pending",
        "applied_at": datetime.utcnow(),
        "approved_at": None,
        "disbursed_at": None,
        "due_date": None,
        "repaid_at": None
    }
    result = await db.loans.insert_one(loan_doc)
    loan_doc["_id"] = str(result.inserted_id)
    return {"success": True, "message": "Loan application submitted", "loan": serialize_doc(loan_doc)}

@api_router.get("/loans/user/{user_id}")
async def get_user_loans(user_id: str):
    loans = await db.loans.find({"user_id": user_id}).sort("applied_at", -1).to_list(100)
    return {"success": True, "loans": [serialize_doc(loan) for loan in loans]}

@api_router.get("/loans/current/{user_id}")
async def get_current_loan(user_id: str):
    loan = await db.loans.find_one({
        "user_id": user_id,
        "status": {"$in": ["pending", "approved", "disbursed"]}
    })
    if not loan:
        return {"success": True, "loan": None}
    return {"success": True, "loan": serialize_doc(loan)}

# KYC APIs
@api_router.post("/kyc/upload")
async def upload_kyc(kyc: KYCUpload):
    # Check if KYC already exists
    existing_kyc = await db.kyc.find_one({"user_id": kyc.user_id})
    if existing_kyc:
        # Update existing KYC
        await db.kyc.update_one(
            {"user_id": kyc.user_id},
            {"$set": {
                "aadhaar_image": kyc.aadhaar_image,
                "pan_image": kyc.pan_image,
                "selfie_image": kyc.selfie_image,
                "updated_at": datetime.utcnow()
            }}
        )
        return {"success": True, "message": "KYC updated successfully"}
    
    kyc_doc = {
        "user_id": kyc.user_id,
        "aadhaar_image": kyc.aadhaar_image,
        "pan_image": kyc.pan_image,
        "selfie_image": kyc.selfie_image,
        "status": "submitted",
        "created_at": datetime.utcnow()
    }
    await db.kyc.insert_one(kyc_doc)
    return {"success": True, "message": "KYC uploaded successfully"}

@api_router.get("/kyc/user/{user_id}")
async def get_user_kyc(user_id: str):
    kyc = await db.kyc.find_one({"user_id": user_id})
    if not kyc:
        return {"success": True, "kyc": None}
    return {"success": True, "kyc": serialize_doc(kyc)}

# Bank Details APIs
@api_router.post("/bank/details")
async def save_bank_details(bank: BankDetailsCreate):
    # Check if bank details already exist
    existing_bank = await db.bank_details.find_one({"user_id": bank.user_id})
    if existing_bank:
        await db.bank_details.update_one(
            {"user_id": bank.user_id},
            {"$set": {
                "account_number": bank.account_number,
                "ifsc": bank.ifsc,
                "bank_name": bank.bank_name,
                "updated_at": datetime.utcnow()
            }}
        )
        return {"success": True, "message": "Bank details updated successfully"}
    
    bank_doc = {
        "user_id": bank.user_id,
        "account_number": bank.account_number,
        "ifsc": bank.ifsc,
        "bank_name": bank.bank_name,
        "created_at": datetime.utcnow()
    }
    await db.bank_details.insert_one(bank_doc)
    return {"success": True, "message": "Bank details saved successfully"}

@api_router.get("/bank/user/{user_id}")
async def get_bank_details(user_id: str):
    bank = await db.bank_details.find_one({"user_id": user_id})
    if not bank:
        return {"success": True, "bank": None}
    return {"success": True, "bank": serialize_doc(bank)}

# Contacts APIs
@api_router.post("/contacts/upload")
async def upload_contacts(contacts: ContactsUpload):
    contacts_doc = {
        "user_id": contacts.user_id,
        "contacts": contacts.contacts,
        "uploaded_at": datetime.utcnow()
    }
    await db.contacts.delete_many({"user_id": contacts.user_id})
    await db.contacts.insert_one(contacts_doc)
    return {"success": True, "message": "Contacts uploaded successfully"}

@api_router.get("/contacts/user/{user_id}")
async def get_user_contacts(user_id: str):
    contacts = await db.contacts.find_one({"user_id": user_id})
    if not contacts:
        return {"success": True, "contacts": None}
    return {"success": True, "contacts": serialize_doc(contacts)}

# Admin APIs
@api_router.post("/admin/login")
async def admin_login(admin: AdminLogin):
    # Simple admin check (username: admin, password: admin123)
    if admin.username == "admin" and admin.password == "admin123":
        return {"success": True, "message": "Login successful", "admin": {"username": admin.username}}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@api_router.get("/admin/users")
async def get_all_users():
    users = await db.users.find().sort("created_at", -1).to_list(1000)
    return {"success": True, "users": [serialize_doc(user) for user in users]}

@api_router.get("/admin/loans")
async def get_all_loans():
    loans = await db.loans.find().sort("applied_at", -1).to_list(1000)
    loans_with_users = []
    for loan in loans:
        user = await db.users.find_one({"_id": ObjectId(loan["user_id"])})
        loan_data = serialize_doc(loan)
        loan_data["user_name"] = user["name"] if user else "Unknown"
        loan_data["user_mobile"] = user["mobile"] if user else "Unknown"
        loans_with_users.append(loan_data)
    return {"success": True, "loans": loans_with_users}

@api_router.get("/admin/loan/{loan_id}")
async def get_loan_details(loan_id: str):
    loan = await db.loans.find_one({"_id": ObjectId(loan_id)})
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    
    user = await db.users.find_one({"_id": ObjectId(loan["user_id"])})
    kyc = await db.kyc.find_one({"user_id": loan["user_id"]})
    bank = await db.bank_details.find_one({"user_id": loan["user_id"]})
    contacts = await db.contacts.find_one({"user_id": loan["user_id"]})
    
    return {
        "success": True,
        "loan": serialize_doc(loan),
        "user": serialize_doc(user),
        "kyc": serialize_doc(kyc) if kyc else None,
        "bank": serialize_doc(bank) if bank else None,
        "contacts": serialize_doc(contacts) if contacts else None
    }

@api_router.post("/admin/loan/update-status")
async def update_loan_status(update: LoanStatusUpdate):
    loan = await db.loans.find_one({"_id": ObjectId(update.loan_id)})
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    
    update_data = {"status": update.status}
    
    if update.status == "approved":
        update_data["approved_at"] = datetime.utcnow()
    elif update.status == "disbursed":
        update_data["disbursed_at"] = datetime.utcnow()
        update_data["due_date"] = datetime.utcnow() + timedelta(days=loan["tenure"])
    elif update.status == "repaid":
        update_data["repaid_at"] = datetime.utcnow()
    
    if update.admin_notes:
        update_data["admin_notes"] = update.admin_notes
    
    await db.loans.update_one({"_id": ObjectId(update.loan_id)}, {"$set": update_data})
    return {"success": True, "message": "Loan status updated successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount admin panel static files
admin_dist_path = ROOT_DIR.parent / "admin" / "dist"
if admin_dist_path.exists():
    app.mount("/admin/assets", StaticFiles(directory=admin_dist_path / "assets"), name="admin-assets")
    
    @app.get("/admin{full_path:path}")
    async def serve_admin(full_path: str):
        return FileResponse(admin_dist_path / "index.html")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
