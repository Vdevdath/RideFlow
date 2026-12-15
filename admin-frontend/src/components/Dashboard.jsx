import { useState, useEffect } from 'react'
import BikeManagement from './BikeManagement'
import BookingManagement from './BookingManagement'
import UserManagement from './UserManagement'
import './Dashboard.css'
import PaymentsManagement from './PaymentsManagement'

function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('bikes')
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch('http://localhost:8080/api/admin/analytics', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>RideFlow Admin</h1>
          <div className="user-info">
            <span>Welcome, {user.name}</span>
            <button onClick={onLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      {analytics && (
        <div className="analytics-grid">
          <div className="analytics-card">
            <h3>Total Users</h3>
            <p className="analytics-value">{analytics.totalUsers}</p>
          </div>
          <div className="analytics-card">
            <h3>Total Bookings</h3>
            <p className="analytics-value">{analytics.totalBookings}</p>
          </div>
          <div className="analytics-card">
            <h3>Active Bookings</h3>
            <p className="analytics-value">{analytics.activeBookings}</p>
          </div>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'bikes' ? 'active' : ''}`}
          onClick={() => setActiveTab('bikes')}
        >
          Bikes
        </button>
        <button
          className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          Bookings
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
  className={`tab ${activeTab === 'payments' ? 'active' : ''}`}
  onClick={() => setActiveTab('payments')}
>
  Payments
</button>
      </div>

      <div className="tab-content">
  {activeTab === 'bikes' && <BikeManagement />}
  {activeTab === 'bookings' && <BookingManagement />}
  {activeTab === 'users' && <UserManagement />}
  {activeTab === 'payments' && <PaymentsManagement />}
</div>
    </div>
  )
}

export default Dashboard
