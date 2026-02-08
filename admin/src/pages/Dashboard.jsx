import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import './Dashboard.css'

const API_URL = window.location.origin

function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLoans: 0,
    pendingLoans: 0,
    approvedLoans: 0,
    disbursedLoans: 0,
    totalAmount: 0,
  })
  const [recentLoans, setRecentLoans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [usersRes, loansRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/users`),
        fetch(`${API_URL}/api/admin/loans`),
      ])

      const usersData = await usersRes.json()
      const loansData = await loansRes.json()

      if (usersData.success && loansData.success) {
        const loans = loansData.loans
        setStats({
          totalUsers: usersData.users.length,
          totalLoans: loans.length,
          pendingLoans: loans.filter((l) => l.status === 'pending').length,
          approvedLoans: loans.filter((l) => l.status === 'approved').length,
          disbursedLoans: loans.filter((l) => l.status === 'disbursed').length,
          totalAmount: loans.reduce((sum, l) => sum + l.amount, 0),
        })
        setRecentLoans(loans.slice(0, 5))
      }
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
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

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 className="page-title">Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#dbeafe' }}>
              👥
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Total Users</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#f3e8ff' }}>
              📋
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalLoans}</div>
              <div className="stat-label">Total Loans</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fef3c7' }}>
              ⏳
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.pendingLoans}</div>
              <div className="stat-label">Pending</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#d1fae5' }}>
              💰
            </div>
            <div className="stat-content">
              <div className="stat-value">
                ₹{stats.totalAmount.toLocaleString('en-IN')}
              </div>
              <div className="stat-label">Total Amount</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
            }}
          >
            <h2>Recent Loan Applications</h2>
            <Link to="/loans" className="btn btn-primary">
              View All
            </Link>
          </div>

          {recentLoans.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280' }}>
              No loan applications yet
            </p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Mobile</th>
                  <th>Amount</th>
                  <th>Tenure</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentLoans.map((loan) => (
                  <tr key={loan._id}>
                    <td>{loan.user_name}</td>
                    <td>{loan.user_mobile}</td>
                    <td>₹{loan.amount.toLocaleString('en-IN')}</td>
                    <td>{loan.tenure} days</td>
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

export default Dashboard