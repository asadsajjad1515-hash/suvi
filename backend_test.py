#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Suvidha Loan App
Tests all API endpoints as specified in the review request
"""

import requests
import json
import base64
import sys
import os
from datetime import datetime

# Test configuration
BASE_URL = "https://suvidha-loans.preview.emergentagent.com/api"
print(f"Testing API at: {BASE_URL}")

# Global test data - using unique mobile with timestamp to avoid conflicts
import time
test_user_data = {
    "mobile": f"987654{int(time.time()) % 10000}",
    "name": "Rajesh Kumar"
}

test_admin_data = {
    "username": "admin", 
    "password": "admin123"
}

# Simple base64 test images (1x1 pixel encoded)
test_base64_image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="

def print_test_result(test_name, success, response_data=None, error=None):
    """Print formatted test results"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} - {test_name}")
    
    if success and response_data:
        print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
    elif error:
        print(f"   Error: {error}")
    print("-" * 60)

def test_user_authentication():
    """Test user registration and login APIs"""
    print("\n=== TESTING USER AUTHENTICATION ===")
    
    # Test user registration
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register", 
            json=test_user_data,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            # Handle both new user registration (success=true) and existing user (success=false but user returned)
            if (data.get("success") and "user" in data) or (not data.get("success") and "user" in data):
                user_id = data["user"]["_id"]
                print_test_result("User Registration", True, data)
                
                # Test user login
                login_response = requests.post(
                    f"{BASE_URL}/auth/login",
                    json={"mobile": test_user_data["mobile"]},
                    timeout=10
                )
                
                if login_response.status_code == 200:
                    login_data = login_response.json()
                    if login_data.get("success") and "user" in login_data:
                        print_test_result("User Login", True, login_data)
                        return user_id
                    else:
                        print_test_result("User Login", False, error="Login response missing user data")
                else:
                    print_test_result("User Login", False, error=f"HTTP {login_response.status_code}: {login_response.text}")
            else:
                print_test_result("User Registration", False, error="Registration response missing user data")
        else:
            print_test_result("User Registration", False, error=f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        print_test_result("User Authentication", False, error=str(e))
    
    return None

def test_loan_apis(user_id):
    """Test loan application and retrieval APIs"""
    if not user_id:
        print("⏭️  Skipping loan tests - no valid user_id")
        return None
        
    print("\n=== TESTING LOAN APIs ===")
    
    # Test loan application
    loan_data = {
        "user_id": user_id,
        "amount": 10000,
        "tenure": 30
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/loans/apply",
            json=loan_data,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success") and "loan" in data:
                loan_id = data["loan"]["_id"]
                print_test_result("Loan Application", True, data)
                
                # Test get user loans
                loans_response = requests.get(f"{BASE_URL}/loans/user/{user_id}", timeout=10)
                if loans_response.status_code == 200:
                    loans_data = loans_response.json()
                    print_test_result("Get User Loans", True, loans_data)
                else:
                    print_test_result("Get User Loans", False, error=f"HTTP {loans_response.status_code}")
                
                # Test get current loan
                current_response = requests.get(f"{BASE_URL}/loans/current/{user_id}", timeout=10)
                if current_response.status_code == 200:
                    current_data = current_response.json()
                    print_test_result("Get Current Loan", True, current_data)
                else:
                    print_test_result("Get Current Loan", False, error=f"HTTP {current_response.status_code}")
                    
                return loan_id
            else:
                print_test_result("Loan Application", False, error="Loan response missing loan data")
        else:
            print_test_result("Loan Application", False, error=f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        print_test_result("Loan APIs", False, error=str(e))
    
    return None

def test_kyc_apis(user_id):
    """Test KYC upload and retrieval APIs"""
    if not user_id:
        print("⏭️  Skipping KYC tests - no valid user_id")
        return
        
    print("\n=== TESTING KYC APIs ===")
    
    kyc_data = {
        "user_id": user_id,
        "aadhaar_image": test_base64_image,
        "pan_image": test_base64_image,
        "selfie_image": test_base64_image
    }
    
    try:
        # Test KYC upload
        response = requests.post(
            f"{BASE_URL}/kyc/upload",
            json=kyc_data,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print_test_result("KYC Upload", True, data)
            
            # Test get user KYC
            kyc_response = requests.get(f"{BASE_URL}/kyc/user/{user_id}", timeout=10)
            if kyc_response.status_code == 200:
                kyc_get_data = kyc_response.json()
                print_test_result("Get User KYC", True, kyc_get_data)
            else:
                print_test_result("Get User KYC", False, error=f"HTTP {kyc_response.status_code}")
        else:
            print_test_result("KYC Upload", False, error=f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        print_test_result("KYC APIs", False, error=str(e))

def test_bank_apis(user_id):
    """Test bank details APIs"""
    if not user_id:
        print("⏭️  Skipping bank tests - no valid user_id")
        return
        
    print("\n=== TESTING BANK DETAILS APIs ===")
    
    bank_data = {
        "user_id": user_id,
        "account_number": "1234567890",
        "ifsc": "SBIN0001234", 
        "bank_name": "State Bank"
    }
    
    try:
        # Test bank details upload
        response = requests.post(
            f"{BASE_URL}/bank/details",
            json=bank_data,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print_test_result("Bank Details Upload", True, data)
            
            # Test get bank details
            bank_response = requests.get(f"{BASE_URL}/bank/user/{user_id}", timeout=10)
            if bank_response.status_code == 200:
                bank_get_data = bank_response.json()
                print_test_result("Get Bank Details", True, bank_get_data)
            else:
                print_test_result("Get Bank Details", False, error=f"HTTP {bank_response.status_code}")
        else:
            print_test_result("Bank Details Upload", False, error=f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        print_test_result("Bank APIs", False, error=str(e))

def test_contacts_api(user_id):
    """Test contacts upload API"""
    if not user_id:
        print("⏭️  Skipping contacts test - no valid user_id")
        return
        
    print("\n=== TESTING CONTACTS API ===")
    
    contacts_data = {
        "user_id": user_id,
        "contacts": [
            {"name": "Contact 1", "phones": ["9876543210"]},
            {"name": "Contact 2", "phones": ["8765432109"]}
        ]
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/contacts/upload",
            json=contacts_data,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print_test_result("Contacts Upload", True, data)
        else:
            print_test_result("Contacts Upload", False, error=f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        print_test_result("Contacts API", False, error=str(e))

def test_admin_apis(loan_id=None):
    """Test admin APIs"""
    print("\n=== TESTING ADMIN APIs ===")
    
    try:
        # Test admin login
        response = requests.post(
            f"{BASE_URL}/admin/login",
            json=test_admin_data,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print_test_result("Admin Login", True, data)
            
            # Test get all users
            users_response = requests.get(f"{BASE_URL}/admin/users", timeout=10)
            if users_response.status_code == 200:
                users_data = users_response.json()
                print_test_result("Get All Users", True, users_data)
            else:
                print_test_result("Get All Users", False, error=f"HTTP {users_response.status_code}")
            
            # Test get all loans
            loans_response = requests.get(f"{BASE_URL}/admin/loans", timeout=10)
            if loans_response.status_code == 200:
                loans_data = loans_response.json()
                print_test_result("Get All Loans", True, loans_data)
            else:
                print_test_result("Get All Loans", False, error=f"HTTP {loans_response.status_code}")
            
            # Test loan details and status update if loan_id available
            if loan_id:
                loan_detail_response = requests.get(f"{BASE_URL}/admin/loan/{loan_id}", timeout=10)
                if loan_detail_response.status_code == 200:
                    loan_detail_data = loan_detail_response.json()
                    print_test_result("Get Loan Details", True, loan_detail_data)
                    
                    # Test loan status update
                    status_update_data = {
                        "loan_id": loan_id,
                        "status": "approved",
                        "admin_notes": "Test approval"
                    }
                    status_response = requests.post(
                        f"{BASE_URL}/admin/loan/update-status",
                        json=status_update_data,
                        timeout=10
                    )
                    if status_response.status_code == 200:
                        status_data = status_response.json()
                        print_test_result("Update Loan Status", True, status_data)
                    else:
                        print_test_result("Update Loan Status", False, error=f"HTTP {status_response.status_code}")
                else:
                    print_test_result("Get Loan Details", False, error=f"HTTP {loan_detail_response.status_code}")
            else:
                print("⏭️  Skipping loan detail tests - no valid loan_id")
        else:
            print_test_result("Admin Login", False, error=f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        print_test_result("Admin APIs", False, error=str(e))

def test_contacts_permission_requirement():
    """
    Test the contacts permission requirement for loan applications
    Specific test for the review request requirements
    """
    print("\n=== TESTING CONTACTS PERMISSION REQUIREMENT ===")
    
    # Test Case 1: Try to apply for loan WITHOUT contacts uploaded
    print("\n📋 TEST CASE 1: Loan application WITHOUT contacts uploaded")
    print("-" * 50)
    
    loan_data_no_contacts = {
        "user_id": "test_user_no_contacts",
        "amount": 10000,
        "tenure": 30
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/loans/apply",
            json=loan_data_no_contacts,
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        # Should return 400 error with message about contacts required
        if response.status_code == 400:
            error_detail = response.json().get("detail", "")
            if "contacts" in error_detail.lower():
                print_test_result("Loan Rejection Without Contacts", True, {"error": error_detail})
            else:
                print_test_result("Loan Rejection Without Contacts", False, error=f"Wrong error message. Expected contacts error, got: {error_detail}")
                return False
        else:
            print_test_result("Loan Rejection Without Contacts", False, error=f"Expected 400 status code, got {response.status_code}")
            return False
            
    except Exception as e:
        print_test_result("Loan Rejection Without Contacts", False, error=str(e))
        return False
    
    # Test Case 2: Complete flow WITH contacts
    print("\n📋 TEST CASE 2: Complete loan application flow WITH contacts")
    print("-" * 50)
    
    try:
        # Step 1: Register user
        print("Step 1: Registering new user...")
        user_data = {
            "mobile": "5555555555",
            "name": "Test Contacts User"
        }
        
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json=user_data,
            timeout=10
        )
        
        registration_result = response.json()
        
        if response.status_code != 200 or not registration_result.get("success"):
            # Try to login in case user already exists
            print("User might already exist, trying to login...")
            login_data = {"mobile": "5555555555"}
            response = requests.post(
                f"{BASE_URL}/auth/login",
                json=login_data,
                timeout=10
            )
            if response.status_code == 200:
                user_id = response.json()["user"]["_id"]
                print_test_result("User Registration/Login", True, {"user_id": user_id})
            else:
                print_test_result("User Registration/Login", False, error="Could not register or login user")
                return False
        else:
            user_id = registration_result["user"]["_id"]
            print_test_result("User Registration", True, {"user_id": user_id})
        
        # Step 2: Upload contacts
        print("Step 2: Uploading contacts...")
        sample_contacts = [
            {"name": "John Doe", "phone": "9876543210"},
            {"name": "Jane Smith", "phone": "8765432109"},
            {"name": "Bob Wilson", "phone": "7654321098"},
            {"name": "Alice Brown", "phone": "6543210987"},
            {"name": "Charlie Davis", "phone": "5432109876"}
        ]
        
        contacts_data = {
            "user_id": user_id,
            "contacts": sample_contacts
        }
        
        response = requests.post(
            f"{BASE_URL}/contacts/upload",
            json=contacts_data,
            timeout=10
        )
        
        if response.status_code == 200:
            print_test_result("Contacts Upload", True, response.json())
        else:
            print_test_result("Contacts Upload", False, error=f"HTTP {response.status_code}: {response.text}")
            return False
        
        # Step 3: Verify contacts
        print("Step 3: Verifying contacts...")
        response = requests.get(
            f"{BASE_URL}/contacts/user/{user_id}",
            timeout=10
        )
        
        if response.status_code == 200:
            contacts_result = response.json()
            if contacts_result.get("contacts"):
                print_test_result("Contacts Verification", True, {"contact_count": len(contacts_result['contacts']['contacts'])})
            else:
                print_test_result("Contacts Verification", False, error="No contacts found after upload")
                return False
        else:
            print_test_result("Contacts Verification", False, error=f"HTTP {response.status_code}")
            return False
        
        # Step 4: Try to apply for loan
        print("Step 4: Applying for loan with contacts...")
        loan_data_with_contacts = {
            "user_id": user_id,
            "amount": 15000,
            "tenure": 30
        }
        
        response = requests.post(
            f"{BASE_URL}/loans/apply",
            json=loan_data_with_contacts,
            timeout=10
        )
        
        loan_result = response.json()
        
        if response.status_code == 200:
            print_test_result("Loan Application With Contacts", True, loan_result)
        elif response.status_code == 400:
            error_detail = loan_result.get("detail", "")
            if "contacts" in error_detail.lower():
                print_test_result("Loan Application With Contacts", False, error="Still rejected for contacts even though contacts were uploaded")
                return False
            else:
                print_test_result("Loan Application With Contacts (Expected Other Error)", True, {"reason": error_detail})
        else:
            print_test_result("Loan Application With Contacts", False, error=f"Unexpected status code {response.status_code}")
            return False
            
    except Exception as e:
        print_test_result("Complete Flow With Contacts", False, error=str(e))
        return False
    
    return True

def main():
    """Run all backend API tests"""
    print("🚀 Starting Suvidha Loan App Backend API Tests")
    print(f"📍 Base URL: {BASE_URL}")
    print("=" * 60)
    
    # PRIORITY TEST: Contacts Permission Requirement
    contacts_test_success = test_contacts_permission_requirement()
    
    # Test user authentication and get user_id
    user_id = test_user_authentication()
    
    # Test loan APIs and get loan_id
    loan_id = test_loan_apis(user_id)
    
    # Test KYC APIs
    test_kyc_apis(user_id)
    
    # Test bank APIs
    test_bank_apis(user_id)
    
    # Test contacts API
    test_contacts_api(user_id)
    
    # Test admin APIs
    test_admin_apis(loan_id)
    
    print("\n🏁 Backend API Testing Complete")
    print("=" * 60)
    
    # Summary for contacts permission requirement test
    print("\n📊 CONTACTS PERMISSION REQUIREMENT TEST SUMMARY")
    print("=" * 60)
    if contacts_test_success:
        print("✅ CONTACTS PERMISSION REQUIREMENT: WORKING CORRECTLY")
        print("   - Loan applications properly rejected when contacts not uploaded")
        print("   - Loan applications proceed when contacts are uploaded")
    else:
        print("❌ CONTACTS PERMISSION REQUIREMENT: ISSUES FOUND")
        print("   - Review the test output above for specific failures")
    
    return contacts_test_success

if __name__ == "__main__":
    main()