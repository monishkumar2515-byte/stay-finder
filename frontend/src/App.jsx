
import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [search, setSearch] = useState('')
  const [stays, setStays] = useState([])
  const [bookings, setBookings] = useState([])
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    axios.get('http://localhost:5000/api/stays')
      .then(response => setStays(response.data))
      .catch(error => console.log(error))
  }, [])
  const fetchBookings = async () => {
  try {
    const response = await axios.get(
      'http://localhost:5000/api/bookings'
    )
    setBookings(response.data)
  } catch (error) {
    console.log(error)
  }
}

  const filteredStays = stays.filter(stay =>
    stay.location.toLowerCase().includes(search.toLowerCase())
  )

  const handleRegister = async (e) => {
    e.preventDefault()

    try {
      const response = await axios.post(
        'http://localhost:5000/api/register',
        { name, email, password }
      )

      setMessage(response.data.message)
      setShowRegister(false)
    } catch (error) {
      setMessage(error.response?.data?.message || 'Registration failed')
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    try {
      const response = await axios.post(
        'http://localhost:5000/api/login',
        { email, password }
      )

      localStorage.setItem('token', response.data.token)
      localStorage.setItem('userName', response.data.name)
      localStorage.setItem('userEmail', email)

      setMessage('Welcome, ' + response.data.name + '!')
      setShowLogin(false)
    } catch (error) {
      setMessage(error.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <h2 className="logo">StayFinder.</h2>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button>Search</button>
        </div>

        <div>
          <button onClick={() => {
            setShowLogin(true)
            setShowRegister(false)
            setMessage('')
          }}>
            Login
          </button>
          <button onClick={() => {
  fetchBookings()
  setMessage('')
}}>
  My Bookings
</button>

          <button onClick={() => {
            setShowRegister(true)
            setShowLogin(false)
            setMessage('')
          }}>
            Register
          </button>
        </div>
      </header>

      {message && <p>{message}</p>}

<section>
  <h2>My Bookings</h2>

  {bookings.length === 0 ? (
    <p>No bookings found.</p>
  ) : (
    bookings.map((booking) => (
      <div key={booking._id}>
        <h3>{booking.stayName}</h3>
        <p>Location: {booking.location}</p>
        <p>Guest: {booking.userName}</p>
        <p>Email: {booking.userEmail}</p>
        <p>Price: ₹{booking.price} / night</p>
      </div>
    ))
  )}
</section>


      {showRegister && (
        <form onSubmit={handleRegister}>
          <h2>Create Account</h2>

          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Register</button>
          <button type="button" onClick={() => setShowRegister(false)}>
            Cancel
          </button>
        </form>
      )}

      {showLogin && (
        <form onSubmit={handleLogin}>
          <h2>Login</h2>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
          <button type="button" onClick={() => setShowLogin(false)}>
            Cancel
          </button>
        </form>
      )}

      <main>
        <section className="hero">
          <h1>Find your place<br />to stay.</h1>
          <p>Discover beautiful stays and unforgettable experiences.</p>
        </section>

        <section className="listings">
          <h2>Popular stays</h2>

          <div className="stay-grid">
            {filteredStays.map(stay => (
              <div className="stay-card" key={stay._id || stay.id}>
                <img src={stay.image} alt={stay.name} />

                <div className="stay-info">
                  <div className="stay-heading">
                    <h3>{stay.name}</h3>
                    <span>★ {stay.rating}</span>
                  </div>

                  <p>{stay.location}</p>
                  <strong>
                    ₹{Number(stay.price).toLocaleString('en-IN')} / night
                  </strong>
                  <button onClick={async () => {
  const userName = localStorage.getItem('userName')

  if (!localStorage.getItem('token')) {
    alert('Please login before booking!')
    return
  }

  try {
    const response = await axios.post(
      'http://localhost:5000/api/bookings',
      {
        userName,
        userEmail: localStorage.getItem('userEmail'),
        stayName: stay.name,
        location: stay.location,
        price: stay.price
      }
    )

    alert(response.data.message)
  } catch (error) {
    alert('Booking failed!')
  }
}}>
  Book Now
</button>
                </div>
              </div>
            ))}
          </div>

          {filteredStays.length === 0 && (
            <p>No stays found. Try another destination.</p>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
