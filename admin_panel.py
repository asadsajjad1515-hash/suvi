import requests
import json
from datetime import datetime

API_URL = "https://suvidha-loans.preview.emergentagent.com/api"

class SuvidhaAdmin:
    def __init__(self):
        self.admin_logged_in = False
    
    def login(self):
        """Admin login"""
        print("\n=== Admin Login ===")
        username = input("Username: ") or "admin"
        password = input("Password: ") or "admin123"
        
        response = requests.post(f"{API_URL}/admin/login", json={
            "username": username,
            "password": password
        })
        
        if response.status_code == 200:
            print("✅ Login successful!")
            self.admin_logged_in = True
            return True
        else:
            print("❌ Login failed!")
            return False
    
    def view_all_loans(self):
        """View all loan applications"""
        print("\n=== All Loan Applications ===")
        response = requests.get(f"{API_URL}/admin/loans")
        data = response.json()
        
        if data['success']:
            loans = data['loans']
            print(f"\nTotal Loans: {len(loans)}\n")
            
            for loan in loans:
                print(f"ID: {loan['_id']}")
                print(f"User: {loan['user_name']} ({loan['user_mobile']})")
                print(f"Amount: ₹{loan['amount']:,}")
                print(f"Status: {loan['status'].upper()}")
                print(f"Applied: {loan['applied_at']}")
                print("-" * 50)
        else:
            print("Failed to fetch loans")
    
    def view_loan_details(self):
        """View specific loan details with KYC"""
        loan_id = input("\nEnter Loan ID: ")
        
        response = requests.get(f"{API_URL}/admin/loan/{loan_id}")
        data = response.json()
        
        if data['success']:
            loan = data['loan']
            user = data['user']
            kyc = data.get('kyc')
            bank = data.get('bank')
            contacts = data.get('contacts')
            
            print(f"\n=== Loan Details ===")
            print(f"Amount: ₹{loan['amount']:,}")
            print(f"Tenure: {loan['tenure']} days")
            print(f"Interest: ₹{loan['interest_amount']:.2f}")
            print(f"Total: ₹{loan['total_amount']:.2f}")
            print(f"Status: {loan['status'].upper()}")
            
            print(f"\n=== User Info ===")
            print(f"Name: {user['name']}")
            print(f"Mobile: {user['mobile']}")
            
            if bank:
                print(f"\n=== Bank Details ===")
                print(f"Account: {bank['account_number']}")
                print(f"IFSC: {bank['ifsc']}")
                print(f"Bank: {bank['bank_name']}")
            
            if contacts:
                print(f"\n=== Contacts ===")
                print(f"Total Contacts: {len(contacts.get('contacts', []))}")
            
            if kyc:
                print(f"\n✅ KYC Documents Available")
            else:
                print(f"\n⚠️ KYC Not Uploaded")
        else:
            print("Loan not found")
    
    def approve_loan(self):
        """Approve a loan"""
        loan_id = input("\nEnter Loan ID to approve: ")
        
        response = requests.post(f"{API_URL}/admin/loan/update-status", json={
            "loan_id": loan_id,
            "status": "approved"
        })
        
        if response.json()['success']:
            print("✅ Loan approved successfully!")
        else:
            print("❌ Failed to approve loan")
    
    def reject_loan(self):
        """Reject a loan"""
        loan_id = input("\nEnter Loan ID to reject: ")
        
        response = requests.post(f"{API_URL}/admin/loan/update-status", json={
            "loan_id": loan_id,
            "status": "rejected"
        })
        
        if response.json()['success']:
            print("✅ Loan rejected successfully!")
        else:
            print("❌ Failed to reject loan")
    
    def disburse_loan(self):
        """Mark loan as disbursed"""
        loan_id = input("\nEnter Loan ID to disburse: ")
        
        response = requests.post(f"{API_URL}/admin/loan/update-status", json={
            "loan_id": loan_id,
            "status": "disbursed"
        })
        
        if response.json()['success']:
            print("✅ Loan marked as disbursed!")
        else:
            print("❌ Failed to update status")
    
    def mark_repaid(self):
        """Mark loan as repaid"""
        loan_id = input("\nEnter Loan ID to mark as repaid: ")
        
        response = requests.post(f"{API_URL}/admin/loan/update-status", json={
            "loan_id": loan_id,
            "status": "repaid"
        })
        
        if response.json()['success']:
            print("✅ Loan marked as repaid!")
        else:
            print("❌ Failed to update status")
    
    def view_users(self):
        """View all users"""
        print("\n=== All Users ===")
        response = requests.get(f"{API_URL}/admin/users")
        data = response.json()
        
        if data['success']:
            users = data['users']
            print(f"\nTotal Users: {len(users)}\n")
            
            for user in users:
                print(f"Name: {user['name']}")
                print(f"Mobile: {user['mobile']}")
                print(f"Registered: {user['created_at']}")
                print("-" * 50)
        else:
            print("Failed to fetch users")
    
    def show_menu(self):
        """Show admin menu"""
        print("\n" + "="*50)
        print("   SUVIDHA ADMIN PANEL")
        print("="*50)
        print("1. View all loans")
        print("2. View loan details")
        print("3. Approve loan")
        print("4. Reject loan")
        print("5. Mark as disbursed")
        print("6. Mark as repaid")
        print("7. View all users")
        print("8. Exit")
        print("="*50)
    
    def run(self):
        """Main admin interface"""
        print("\n🚀 Welcome to Suvidha Admin Panel")
        
        if not self.login():
            return
        
        while True:
            self.show_menu()
            choice = input("\nEnter your choice (1-8): ")
            
            if choice == '1':
                self.view_all_loans()
            elif choice == '2':
                self.view_loan_details()
            elif choice == '3':
                self.approve_loan()
            elif choice == '4':
                self.reject_loan()
            elif choice == '5':
                self.disburse_loan()
            elif choice == '6':
                self.mark_repaid()
            elif choice == '7':
                self.view_users()
            elif choice == '8':
                print("\n👋 Goodbye!")
                break
            else:
                print("❌ Invalid choice")
            
            input("\nPress Enter to continue...")

if __name__ == "__main__":
    admin = SuvidhaAdmin()
    admin.run()
