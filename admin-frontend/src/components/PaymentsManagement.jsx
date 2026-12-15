
import { useCallback, useEffect, useState } from 'react'
import './PaymentsManagement.css'

function formatDate(value, includeTime = false) {
  if (!value) return '—'

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = new Date(dateOnly ? `${value}T00:00:00` : value)

  if (Number.isNaN(date.getTime())) return value

  return includeTime
    ? date.toLocaleString('en-IN')
    : date.toLocaleDateString('en-IN')
}

function formatMoney(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0))
}

function PaymentsManagement() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('adminToken')

      if (!token) {
        throw new Error('Admin session not found. Please sign in again.')
      }

      const response = await fetch(
        'http://localhost:8080/api/admin/payments',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.detail ||
          `Failed to load payments (${response.status}).`
        )
      }

      if (!Array.isArray(data)) {
        throw new Error('Unexpected response received from the server.')
      }

      setPayments(data)
    } catch (err) {
      setError(err.message || 'Could not load payment records.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  const paidPayments = payments.filter(
    (payment) => payment.paymentStatus === 'PAID'
  )

  const capturedTotal = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  )

  return (
    <div className="payments-management">
      <div className="payment-section-header">
        <div>
          <p className="payment-eyebrow">TRANSACTION OVERVIEW</p>
          <h2>Payment Management</h2>
          <p className="payment-description">
            Review payment records, customer bookings and gateway references.
          </p>
        </div>

        <button
          type="button"
          className="payment-refresh"
          onClick={fetchPayments}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : '↻ Refresh'}
        </button>
      </div>

      <div className="payment-summary-grid">
        <article className="payment-stat">
          <span>Total payment records</span>
          <strong>{payments.length}</strong>
        </article>

        <article className="payment-stat">
          <span>Successfully paid</span>
          <strong>{paidPayments.length}</strong>
        </article>

        <article className="payment-stat">
          <span>Captured payment value</span>
          <strong>{formatMoney(capturedTotal)}</strong>
        </article>
      </div>

      {error && (
        <div className="payment-error" role="alert">
          <strong>Couldn't load payments.</strong>
          <p>{error}</p>
          <button type="button" onClick={fetchPayments}>
            Try again
          </button>
        </div>
      )}

      {loading && payments.length === 0 ? (
        <div className="payment-empty-state">
          Loading payment records...
        </div>
      ) : !error && payments.length === 0 ? (
        <div className="payment-empty-state">
          <h3>No payment records yet</h3>
          <p>
            Payment attempts will appear here when they are saved by the backend.
          </p>
        </div>
      ) : (
        !error && (
          <div className="payment-table-container">
            <table className="payment-table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Bike</th>
                  <th>Rental dates</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Payment status</th>
                  <th>Booking status</th>
                  <th>Gateway order ID</th>
                  <th>Gateway payment ID</th>
                  <th>Paid at</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>#{payment.paymentId}</td>
                    <td>#{payment.bookingId}</td>

                    <td>
                      <div className="payment-customer">
                        <strong>{payment.customerName || '—'}</strong>
                        <span>{payment.customerEmail || '—'}</span>
                      </div>
                    </td>

                    <td>{payment.bikeName || '—'}</td>

                    <td>
                      {formatDate(payment.startDate)}
                      <span className="payment-date-separator"> to </span>
                      {formatDate(payment.endDate)}
                    </td>

                    <td className="payment-amount">
                      {formatMoney(payment.amount, payment.currency)}
                    </td>

                    <td>{payment.method || 'Not recorded'}</td>

                    <td>
                      <span
                        className={`payment-badge payment-${(
                          payment.paymentStatus || 'unknown'
                        ).toLowerCase()}`}
                      >
                        {payment.paymentStatus || 'UNKNOWN'}
                      </span>
                    </td>

                    <td>
                      <span className="payment-booking-status">
                        {payment.bookingStatus || 'UNKNOWN'}
                      </span>
                    </td>

                    <td>
                      <code className="payment-reference">
                        {payment.gatewayOrderId || '—'}
                      </code>
                    </td>

                    <td>
                      <code className="payment-reference">
                        {payment.gatewayPaymentId || '—'}
                      </code>
                    </td>

                    <td>{formatDate(payment.paidAt, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <p className="payment-footer-note">
        Payment totals include records marked PAID only. This screen is for
        transaction visibility; it does not initiate charges or refunds.
      </p>
    </div>
  )
}

export default PaymentsManagement
