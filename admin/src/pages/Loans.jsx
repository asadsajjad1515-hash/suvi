import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const API_URL = window.location.origin

function Loans() {
  const navigate = useNavigate()
  const [loans, setLoans] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLoans()
  }, [])

  const loadLoans = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/loans`)
      const data = await response.json()

      if (data.success) {
        setLoans(data.loans)
      }
    } catch (error) {
      console.error('Error loading loans:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLoans =
    filter === 'all' ? loans : loans.filter((loan) => loan.status === filter)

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

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 className="page-title">Loan Applications ({loans.length})</h1>

        <div style={{ marginBottom: '20px' }}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              padding: '10px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
            }}
          >
            <option value="all">All Loans</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="disbursed">Disbursed</option>
            <option value="rejected">Rejected</option>
            <option value="repaid">Repaid</option>
          </select>
        </div>

        <div className="card">
          {filteredLoans.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280' }}>
              No loans found
            </p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Mobile</th>
                  <th>Amount</th>
                  <th>Tenure</th>
                  <th>Total Repayment</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLoans.map((loan) => (
                  <tr key={loan._id}>
                    <td>{loan.user_name}</td>
                    <td>{loan.user_mobile}</td>
                    <td>₹{loan.amount.toLocaleString('en-IN')}</td>
                    <td>{loan.tenure} days</td>
                    <td>₹{loan.total_amount.toFixed(2)}</td>
                    <td>
                      <span className={`badge badge-${loan.status}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td>
                      {new Date(loan.applied_at).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary"
                        onClick={() => navigate(`/loans/${loan._id}`)}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default Loans