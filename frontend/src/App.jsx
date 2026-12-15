
import { useEffect, useMemo, useState } from 'react'
import './App.css'


function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All bikes')
  const [notice, setNotice] = useState('')
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [user, setUser] = useState(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [selectedBike, setSelectedBike] = useState(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showMyBookings, setShowMyBookings] = useState(false)
  useEffect(() => {
  let cancelled = false

  async function fetchBikes() {
    try {
      const response = await fetch(
        'http://localhost:8080/api/bikes'
      )

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`)
      }

      const data = await response.json()

      if (!cancelled) {
        setBikes(data)
      }
    } catch (error) {
      if (!cancelled) {
        setLoadError(
          'Could not load bikes. Check that the Java backend is running.'
        )
      }
    } finally {
      if (!cancelled) {
        setLoading(false)
      }
    }
  }

  fetchBikes()

  return () => {
    cancelled = true
  }
}, [])

  useEffect(() => {
    const token = localStorage.getItem('userToken')
    const userData = localStorage.getItem('userData')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const handleLogin = (userData, token) => {
    localStorage.setItem('userToken', token)
    localStorage.setItem('userData', JSON.stringify(userData))
    setUser(userData)
    setShowAuthModal(false)
    setNotice(`Welcome back, ${userData.name}!`)
  }

  const handleLogout = () => {
    localStorage.removeItem('userToken')
    localStorage.removeItem('userData')
    setUser(null)
    setNotice('You have been logged out.')
  }
  const filteredBikes = useMemo(() => {
    return bikes.filter((bike) => {
      const matchesSearch =
        `${bike.name} ${bike.category}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesCategory =
        category === 'All bikes' || bike.category === category

      return matchesSearch && matchesCategory
    })
  }, [bikes, search, category])

  function handleSearch(event) {
    event.preventDefault()
    document.getElementById('fleet')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <a className="brand" href="#home" aria-label="RideFlow home">
          <span className="brand-mark">R</span>
          <span>rideflow<span className="brand-period">.</span></span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#fleet">Explore bikes</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </nav>

        {user ? (
          <div className="user-menu">
            <span className="user-name">{user.name}</span>
            <button
              className="button button-outline nav-button"
              onClick={() => setShowMyBookings(true)}
            >
              My Bookings
            </button>
            <button
              className="button button-dark nav-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            className="button button-dark nav-button"
            onClick={() => {
              setAuthMode('login')
              setShowAuthModal(true)
            }}
          >
            Sign in <span aria-hidden="true">↗</span>
          </button>
        )}
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              YOUR CITY. YOUR RIDE.
            </div>

            <h1>
              The road is yours.
              <br />
              <span>Go explore.</span>
            </h1>

            <p className="hero-description">
              Find a ride that fits your plans. From everyday
              city trips to unforgettable weekend escapes, your
              next adventure starts here.
            </p>

            <div className="hero-actions">
              <a className="button button-lime" href="#fleet">
                Find your ride <span aria-hidden="true">↗</span>
              </a>
              <a className="text-link" href="#how-it-works">
                How it works <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">✓</div>
              <span>Easy booking</span>
              <span className="trust-separator">·</span>
              <span>Transparent pricing</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              className="hero-image"
              src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1400&q=90"
              alt="Motorcycle ready for a ride"
            />

            <div className="image-shade" />

            <div className="image-caption">
              <span className="caption-label">YOUR NEXT ADVENTURE</span>
              <span className="caption-title">Starts with a ride.</span>
            </div>

            <div className="floating-card">
              <span className="floating-icon">↗</span>
              <div>
                <strong>Freedom to explore</strong>
                <span>One ride at a time.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="search-section" aria-label="Find a bike">
          <form className="search-panel" onSubmit={handleSearch}>
            <div className="search-field">
              <label htmlFor="bike-search">FIND YOUR RIDE</label>
              <input
                id="bike-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search bike or category..."
              />
            </div>

            <div className="search-divider" />

            <div className="search-field category-field">
              <label htmlFor="bike-category">BIKE CATEGORY</label>
              <select
                id="bike-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option>All bikes</option>
                <option>Cruiser</option>
                <option>Sport</option>
                <option>Adventure</option>
              </select>
            </div>

            <button className="button button-dark search-button" type="submit">
              Search bikes <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>

        <section className="fleet-section section-container" id="fleet">
          <div className="section-heading">
            <div>
              <div className="eyebrow section-eyebrow">THE COLLECTION</div>
              <h2>Find your kind of ride<span>.</span></h2>
              <p className="section-description">
                Carefully selected rides for wherever life takes you.
              </p>
            </div>

            <span className="fleet-count">
              {filteredBikes.length} bikes available
            </span>
          </div>

          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice('')} aria-label="Dismiss message">
                ×
              </button>
            </div>
          )}

          {loading ? (
            <div className="empty-state">
              <h3>Loading bikes...</h3>
              <p>Fetching the latest catalogue.</p>
            </div>
          ) : loadError ? (
            <div className="empty-state" role="alert">
              <h3>Couldn't load bikes</h3>
              <p>{loadError}</p>
              <button
                className="button button-dark"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          ) : filteredBikes.length > 0 ? (
            <div className="bike-grid">
              {filteredBikes.map((bike) => (
                <article className="bike-card" key={bike.id}>
                  <div className="bike-image-wrap">
                    <img
                      src={bike.imageUrl}
                      alt={bike.name}
                      className="bike-image"
                      loading="lazy"
                    />
                    <span className="bike-tag">
                      {bike.available ? 'AVAILABLE' : 'UNAVAILABLE'}
                    </span>
                  </div>

                  <div className="bike-details">
                    <div className="bike-category">{bike.category}</div>
                    <h3>{bike.name}</h3>

                    <div className="bike-specs">
                      <span>⚙ {bike.engine}</span>
                      <span>↔ {bike.transmission}</span>
                    </div>

                    <div className="bike-card-footer">
                      <div className="price">
                        <strong>
                          ₹{Number(bike.dailyRate).toLocaleString('en-IN')}
                        </strong>
                        <span>/ day</span>
                      </div>

                      <button
                        className="button button-outline"
                        onClick={() => {
                          if (!user) {
                            setAuthMode('login')
                            setShowAuthModal(true)
                            setNotice('Please sign in to book a ride.')
                          } else {
                            setSelectedBike(bike)
                            setShowBookingModal(true)
                          }
                        }}
                      >
                        Book ride <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">⌕</span>
              <h3>No matching bikes found</h3>
              <p>Try another search or choose a different category.</p>
              <button
                className="button button-dark"
                onClick={() => {
                  setSearch('')
                  setCategory('All bikes')
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section-container">
            <div className="eyebrow section-eyebrow">SIMPLE BY DESIGN</div>
            <h2>Your ride, in three steps<span>.</span></h2>

            <div className="steps-grid">
              <article className="step-card">
                <span className="step-number">01</span>
                <h3>Choose your bike</h3>
                <p>Explore the collection and find a bike that suits your trip.</p>
              </article>

              <article className="step-card">
                <span className="step-number">02</span>
                <h3>Pick your dates</h3>
                <p>Select your rental period and check the total rental cost.</p>
              </article>

              <article className="step-card">
                <span className="step-number">03</span>
                <h3>Hit the road</h3>
                <p>Confirm your reservation and get ready to explore.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="about-strip" id="about">
          <div>
            <div className="eyebrow">BUILT FOR THE JOURNEY</div>
            <h2>More than a destination.<br />It's the ride along the way.</h2>
          </div>
          <p>
            RideFlow is a bike rental platform project focused on making
            browsing and booking rides simple, clear and convenient.
          </p>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">R</span>
          <span>rideflow<span className="brand-period">.</span></span>
        </a>

        <a href="#home" className="back-to-top">Back to top ↑</a>
      </footer>

      {showAuthModal && (
        <div className="auth-modal">
          <div className="auth-modal-content">
            <button
              className="auth-modal-close"
              onClick={() => setShowAuthModal(false)}
            >
              ×
            </button>

            <div className="auth-tabs">
              <button
                className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => setAuthMode('login')}
              >
                Sign In
              </button>
              <button
                className={`auth-tab ${authMode === 'register' ? 'active' : ''}`}
                onClick={() => setAuthMode('register')}
              >
                Sign Up
              </button>
            </div>

            {authMode === 'login' ? (
              <LoginForm onLogin={handleLogin} />
            ) : (
              <RegisterForm onLogin={handleLogin} />
            )}
          </div>
        </div>
      )}

      {showBookingModal && selectedBike && (
        <BookingModal
          bike={selectedBike}
          user={user}
          onClose={() => setShowBookingModal(false)}
          onSuccess={() => {
            setShowBookingModal(false)
            setNotice('Booking confirmed successfully!')
          }}
        />
      )}

      {showMyBookings && (
        <MyBookingsModal
          user={user}
          onClose={() => setShowMyBookings(false)}
        />
      )}
    </div>
  )
}

function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      onLogin(
        { email: data.email, name: data.name, role: data.role },
        data.token
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      {error && <div className="auth-error">{error}</div>}
      <div className="auth-form-group">
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="auth-form-group">
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  )
}

function RegisterForm({ onLogin }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data || 'Registration failed')
      }

      const loginResponse = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      })

      const loginData = await loginResponse.json()

      if (!loginResponse.ok) {
        throw new Error('Registration successful but login failed')
      }

      onLogin(
        { email: loginData.email, name: loginData.name, role: loginData.role },
        loginData.token
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      {error && <div className="auth-error">{error}</div>}
      <div className="auth-form-group">
        <label>Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div className="auth-form-group">
        <label>Email</label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>
      <div className="auth-form-group">
        <label>Phone (optional)</label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />
      </div>
      <div className="auth-form-group">
        <label>Password</label>
        <input
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
          minLength="6"
        />
      </div>
      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Creating account...' : 'Sign Up'}
      </button>
    </form>
  )
}
function BookingModal({ bike, user, onClose, onSuccess }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  const minDate = today.toISOString().split('T')[0]

  const days =
    startDate && endDate && endDate >= startDate
      ? Math.round(
          (new Date(`${endDate}T00:00:00`) -
            new Date(`${startDate}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        ) + 1
      : 0

  const totalAmount = days * Number(bike.dailyRate)

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }

      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(!!window.Razorpay)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!startDate || !endDate || endDate < startDate) {
      setError('Please select valid rental dates.')
      return
    }

    const token = localStorage.getItem('userToken')

    if (!token) {
      setError('Please sign in again before booking.')
      return
    }

    setLoading(true)

    let order

    try {
      const scriptLoaded = await loadRazorpayScript()

      if (!scriptLoaded) {
        throw new Error(
          'Could not load Razorpay Checkout. Check your internet connection and retry.'
        )
      }

      // Create the order on the backend.
      // The backend calculates the authoritative rental amount.
      const orderResponse = await fetch(
        'http://localhost:8080/api/payments/create-order',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bikeId: bike.id,
            startDate,
            endDate,
          }),
        }
      )

      const orderData = await orderResponse.json().catch(() => ({}))

      if (!orderResponse.ok) {
        throw new Error(
          orderData.message ||
            orderData.detail ||
            orderData.error ||
            'Could not create the payment order. Check the backend configuration.'
        )
      }

      order = orderData

      if (!order.orderId || !order.keyId || !order.bookingId) {
        throw new Error('The backend returned an incomplete payment order.')
      }
    } catch (err) {
      setError(err.message || 'Unable to start checkout.')
      setLoading(false)
      return
    }

    setLoading(false)

    const options = {
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: 'RideFlow',
      description: `Bike rental: ${bike.name}`,
      order_id: order.orderId,

      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },

      theme: {
        color: '#173d32',
      },

      handler: async (gatewayResponse) => {
        setLoading(true)
        setError('')

        try {
          // Send Razorpay's response to our backend for verification.
          const verifyResponse = await fetch(
            'http://localhost:8080/api/payments/verify',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                bookingId: order.bookingId,
                razorpayOrderId: gatewayResponse.razorpay_order_id,
                razorpayPaymentId: gatewayResponse.razorpay_payment_id,
                razorpaySignature: gatewayResponse.razorpay_signature,
              }),
            }
          )

          const verification = await verifyResponse.json().catch(() => ({}))

          if (!verifyResponse.ok) {
            throw new Error(
              verification.message ||
                verification.detail ||
                verification.error ||
                'Payment verification failed.'
            )
          }

          if (verification.status !== 'PAID') {
            throw new Error(
              'Payment has not been verified. Your booking is not yet confirmed.'
            )
          }

          onSuccess()
        } catch (err) {
          setError(
            `${err.message} Your booking reference is ${order.bookingId}. ` +
              'If money was deducted, check your booking status before trying to pay again.'
          )
        } finally {
          setLoading(false)
        }
      },

      modal: {
        ondismiss: () => {
          setLoading(false)
          setError(
            'Checkout was closed. The booking is not confirmed unless payment is verified.'
          )
        },
      },
    }

    const checkout = new window.Razorpay(options)

    checkout.on('payment.failed', (event) => {
      setError(
        event.error?.description ||
          'Payment failed. Your booking has not been confirmed.'
      )
    })

    checkout.open()
  }

  return (
    <div className="auth-modal">
      <div className="auth-modal-content">
        <button
          className="auth-modal-close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>

        <h2>Book {bike.name}</h2>
        <p className="booking-subtitle">
          Select your rental dates and pay securely
        </p>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="booking-details">
            <div className="booking-detail-item">
              <span className="detail-label">Daily Rate</span>
              <span className="detail-value">
                ₹{Number(bike.dailyRate).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="booking-detail-item">
              <span className="detail-label">Category</span>
              <span className="detail-value">{bike.category}</span>
            </div>
          </div>

          <div className="auth-form-group">
            <label htmlFor="booking-start-date">Start Date</label>
            <input
              id="booking-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={minDate}
              required
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="booking-end-date">End Date</label>
            <input
              id="booking-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || minDate}
              required
            />
          </div>

          {days > 0 && (
            <div className="booking-summary">
              <div className="summary-row">
                <span>Duration</span>
                <span>
                  {days} day{days === 1 ? '' : 's'}
                </span>
              </div>

              <div className="summary-row total">
                <span>Estimated Total</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading || days <= 0}
          >
            {loading
              ? 'Preparing secure checkout...'
              : `Proceed to Payment — ₹${totalAmount.toLocaleString('en-IN')}`}
          </button>

          <p className="booking-subtitle">
            Payment is processed through Razorpay Checkout.
          </p>
        </form>
      </div>
    </div>
  )
}

function MyBookingsModal({ user, onClose }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reconcilingBookingId, setReconcilingBookingId] = useState(null)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('userToken')
      const response = await fetch('http://localhost:8080/api/bookings/my-bookings', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch bookings')
      }

      const data = await response.json()
      setBookings(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  const handleReconcilePayment = async (bookingId) => {
  setError('')
  setReconcilingBookingId(bookingId)

  try {
    const token = localStorage.getItem('userToken')

    const response = await fetch(
      `http://localhost:8080/api/payments/reconcile-booking/${bookingId}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        data.message || data.detail ||
        'Could not reconcile the payment.'
      )
    }

    await fetchBookings()
  } catch (err) {
    setError(err.message)
  } finally {
    setReconcilingBookingId(null)
  }
}

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return

    try {
      const token = localStorage.getItem('userToken')
      const response = await fetch(`http://localhost:8080/api/bookings/${bookingId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        fetchBookings()
      }
    } catch (err) {
      setError('Failed to cancel booking')
    }
  }

  return (
    <div className="auth-modal">
      <div className="auth-modal-content bookings-modal">
        <button
          className="auth-modal-close"
          onClick={onClose}
        >
          ×
        </button>

        <h2>My Bookings</h2>

        {loading ? (
          <div className="loading-bookings">Loading your bookings...</div>
        ) : error ? (
          <div className="auth-error">{error}</div>
        ) : bookings.length === 0 ? (
          <div className="no-bookings">
            <p>You haven't made any bookings yet.</p>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-card-header">
                  <h3>{booking.bike?.name || 'N/A'}</h3>
                  <span className={`booking-status status-${booking.status?.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </div>
                <div className="booking-card-details">
                  <div className="booking-detail-row">
                    <span>Dates:</span>
                    <span>
                      {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="booking-detail-row">
                    <span>Total:</span>
                    <span>₹{Number(booking.totalAmount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="booking-detail-row">
                    <span>Booked on:</span>
                    <span>{new Date(booking.bookingDate).toLocaleDateString()}</span>
                  </div>
                </div>
                {booking.status === 'PENDING_PAYMENT' && (
                  <button
                    type="button"
                    className="auth-submit"
                    disabled={reconcilingBookingId === booking.id}
                    onClick={() => handleReconcilePayment(booking.id)}
                  >
                    {reconcilingBookingId === booking.id
                      ? 'Checking payment...'
                      : 'Check previous payment'}
                  </button>
                )}

                {booking.status === 'CONFIRMED' && (
                  <button
                    className="cancel-booking-button"
                    onClick={() => handleCancelBooking(booking.id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
