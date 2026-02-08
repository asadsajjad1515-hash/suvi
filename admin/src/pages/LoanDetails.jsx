import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import './LoanDetails.css'

const API_URL = window.location.origin

function LoanDetails() {
  const { loanId } = useParams()
  const navigate = useNavigate()
  const [loanData, setLoanData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    loadLoanDetails()
  }, [loanId])

  const loadLoanDetails = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/loan/${loanId}`)
      const data = await response.json()

      if (data.success) {
        setLoanData(data)
      }
    } catch (error) {
      console.error('Error loading loan details:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateLoanStatus = async (status) => {
    if (!confirm(`Are you sure you want to ${status} this loan?`)) return

    setUpdating(true)
    try {
      const response = await fetch(`${API_URL}/api/admin/loan/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loan_id: loanId, status }),
      })

      const data = await response.json()

      if (data.success) {
        alert(`Loan ${status} successfully!`)
        loadLoanDetails()
      } else {
        alert('Failed to update loan status')
      }
    } catch (error) {
      console.error('Error updating loan:', error)
      alert('Failed to update loan status')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
        </div>
      </div>
    )
  }

  if (!loanData) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            Loan not found
          </div>
        </div>
      </div>
    )
  }

  const { loan, user, kyc, bank, contacts } = loanData

  return (
    <div>
      <Navbar />
      <div className="container">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/loans')}
          style={{ marginBottom: '20px' }}
        >
          ← Back to Loans
        </button>

        <h1 className="page-title">Loan Application Details</h1>

        <div className="details-grid">
          <div className="details-section">
            <div className="card">
              <h2>Loan Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Amount</label>
                  <value>₹{loan.amount.toLocaleString('en-IN')}</value>
                </div>
                <div className="info-item">
                  <label>Tenure</label>
                  <value>{loan.tenure} days</value>
                </div>
                <div className="info-item">
                  <label>Interest Rate</label>
                  <value>{loan.interest_rate}% per month</value>
                </div>
                <div className="info-item">
                  <label>Interest Amount</label>
                  <value>₹{loan.interest_amount.toFixed(2)}</value>
                </div>
                <div className="info-item">
                  <label>Total Repayment</label>
                  <value className="highlight">
                    ₹{loan.total_amount.toFixed(2)}
                  </value>
                </div>
                <div className="info-item">
                  <label>Status</label>
                  <span className={`badge badge-${loan.status}`}>
                    {loan.status}
                  </span>
                </div>
                <div className="info-item">
                  <label>Applied On</label>
                  <value>
                    {new Date(loan.applied_at).toLocaleString('en-IN')}
                  </value>
                </div>
                {loan.due_date && (
                  <div className="info-item">
                    <label>Due Date</label>
                    <value>
                      {new Date(loan.due_date).toLocaleDateString('en-IN')}
                    </value>
                  </div>
                )}
              </div>

              {loan.status === 'pending' && (
                <div className="action-buttons">
                  <button
                    className="btn btn-success"
                    onClick={() => updateLoanStatus('approved')}
                    disabled={updating}
                  >
                    Approve Loan
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => updateLoanStatus('rejected')}
                    disabled={updating}
                  >
                    Reject Loan
                  </button>
                </div>
              )}

              {loan.status === 'approved' && (
                <div className="action-buttons">
                  <button
                    className="btn btn-success"
                    onClick={() => updateLoanStatus('disbursed')}
                    disabled={updating}
                  >
                    Mark as Disbursed
                  </button>
                </div>
              )}

              {loan.status === 'disbursed' && (
                <div className="action-buttons">
                  <button
                    className="btn btn-success"
                    onClick={() => updateLoanStatus('repaid')}
                    disabled={updating}
                  >
                    Mark as Repaid
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => updateLoanStatus('overdue')}
                    disabled={updating}
                  >
                    Mark as Overdue
                  </button>
                </div>
              )}
            </div>

            <div className="card">
              <h2>User Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Name</label>
                  <value>{user.name}</value>
                </div>
                <div className="info-item">
                  <label>Mobile</label>
                  <value>+91 {user.mobile}</value>
                </div>
                <div className="info-item">
                  <label>Registered On</label>
                  <value>
                    {new Date(user.created_at).toLocaleString('en-IN')}
                  </value>
                </div>
              </div>
            </div>

            {bank && (
              <div className="card">
                <h2>Bank Details</h2>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Account Number</label>
                    <value>{bank.account_number}</value>
                  </div>
                  <div className="info-item">
                    <label>IFSC Code</label>
                    <value>{bank.ifsc}</value>
                  </div>
                  <div className="info-item">
                    <label>Bank Name</label>
                    <value>{bank.bank_name}</value>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="details-section">
            {kyc && (
              <div className="card">
                <h2>KYC Documents</h2>
                <div className="kyc-images">
                  <div className="kyc-item">
                    <label>Aadhaar Card</label>
                    <img
                      src={kyc.aadhaar_image}
                      alt="Aadhaar"
                      className="kyc-image"
                    />
                  </div>
                  <div className="kyc-item">
                    <label>PAN Card</label>
                    <img src={kyc.pan_image} alt="PAN" className="kyc-image" />
                  </div>
                  <div className="kyc-item">
                    <label>Selfie</label>
                    <img
                      src={kyc.selfie_image}
                      alt="Selfie"
                      className="kyc-image"
                    />
                  </div>
                </div>
              </div>
            )}

            {contacts && (
              <div className="card">
                <h2>Contacts ({contacts.contacts.length})</h2>
                <div className="contacts-list">
                  {contacts.contacts.slice(0, 10).map((contact, idx) => (
                    <div key={idx} className="contact-item">
                      <strong>{contact.name}</strong>
                      <span>
                        {contact.phones.length > 0
                          ? contact.phones[0]
                          : 'No phone'}
                      </span>
                    </div>
                  ))}
                  {contacts.contacts.length > 10 && (
                    <div style={{ textAlign: 'center', marginTop: '10px' }}>
                      <small>
                        ...and {contacts.contacts.length - 10} more contacts
                      </small>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoanDetails