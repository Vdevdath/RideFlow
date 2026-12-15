import { useState, useEffect } from 'react'
import './BookingManagement.css'

function BookingManagement() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch('http://localhost:8080/api/bookings', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBookings(data)
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (bookingId, newStatus) => {
    const token = localStorage.getItem('adminToken')
    try {
      const response = await fetch(`http://localhost:8080/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        fetchBookings()
      }
    } catch (error) {
      console.error('Failed to update booking status:', error)
    }
  }

  if (loading) return <div className="loading">Loading bookings...</div>

  return (
    <div className="booking-management">
      <div className="section-header">
        <h2>Booking Management</h2>
      </div>

      <div className="booking-table-container">
        <table className="booking-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Bike</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>#{booking.id}</td>
                <td>{booking.user?.name || 'N/A'}</td>
                <td>{booking.bike?.name || 'N/A'}</td>
                <td>{new Date(booking.startDate).toLocaleDateString()}</td>
                <td>{new Date(booking.endDate).toLocaleDateString()}</td>
                <td>₹{Number(booking.totalAmount).toLocaleString('en-IN')}</td>
                <td>
                  <span className={`status status-${booking.status.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </td>
                <td>
                  {booking.status === 'CONFIRMED' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(booking.id, 'COMPLETED')}
                        className="complete-button"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(booking.id, 'CANCELLED')}
                        className="cancel-button"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default BookingManagement
