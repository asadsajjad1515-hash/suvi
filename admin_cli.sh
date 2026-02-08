#!/bin/bash

# Suvidha Admin Management Script
# Easy command-line interface for admin operations

API_URL="https://suvidha-loans.preview.emergentagent.com/api"

echo "========================================"
echo "   Suvidha Loan App - Admin Panel"
echo "========================================"
echo ""

# Function to show menu
show_menu() {
    echo "Choose an option:"
    echo "1. View all loans"
    echo "2. View all users"
    echo "3. Approve a loan"
    echo "4. Reject a loan"
    echo "5. Mark loan as disbursed"
    echo "6. Mark loan as repaid"
    echo "7. View loan details"
    echo "8. Exit"
    echo ""
}

# Function to view all loans
view_loans() {
    echo "Fetching all loans..."
    curl -s "$API_URL/admin/loans" | python3 -m json.tool
}

# Function to view all users
view_users() {
    echo "Fetching all users..."
    curl -s "$API_URL/admin/users" | python3 -m json.tool
}

# Function to update loan status
update_loan() {
    local loan_id=$1
    local status=$2
    
    echo "Updating loan $loan_id to status: $status"
    curl -s -X POST "$API_URL/admin/loan/update-status" \
        -H "Content-Type: application/json" \
        -d "{\"loan_id\":\"$loan_id\",\"status\":\"$status\"}" | python3 -m json.tool
}

# Function to view loan details
view_loan_details() {
    local loan_id=$1
    echo "Fetching details for loan: $loan_id"
    curl -s "$API_URL/admin/loan/$loan_id" | python3 -m json.tool
}

# Main loop
while true; do
    show_menu
    read -p "Enter your choice [1-8]: " choice
    
    case $choice in
        1)
            view_loans
            ;;
        2)
            view_users
            ;;
        3)
            read -p "Enter Loan ID to approve: " loan_id
            update_loan "$loan_id" "approved"
            ;;
        4)
            read -p "Enter Loan ID to reject: " loan_id
            update_loan "$loan_id" "rejected"
            ;;
        5)
            read -p "Enter Loan ID to mark as disbursed: " loan_id
            update_loan "$loan_id" "disbursed"
            ;;
        6)
            read -p "Enter Loan ID to mark as repaid: " loan_id
            update_loan "$loan_id" "repaid"
            ;;
        7)
            read -p "Enter Loan ID to view details: " loan_id
            view_loan_details "$loan_id"
            ;;
        8)
            echo "Goodbye!"
            exit 0
            ;;
        *)
            echo "Invalid option. Please try again."
            ;;
    esac
    
    echo ""
    read -p "Press Enter to continue..."
    clear
done
