
import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabaseClient'

const events = [
  { id: 1, name: 'Tech Fest 2026', category: 'Technology', icon: '💻', description: 'Technology • Innovation • Coding' },
  { id: 2, name: 'Music Night', category: 'Music', icon: '🎸', description: 'Music • Entertainment • Fun' },
  { id: 3, name: 'Sports Championship', category: 'Sports', icon: '🏆', description: 'Sports • Competition • Teamwork' },
  { id: 4, name: 'AI Workshop', category: 'Technology', icon: '🤖', description: 'AI • Machine Learning • Future' },
  { id: 5, name: 'Dance Competition', category: 'Music', icon: '💃', description: 'Dance • Performance • Creativity' },
  { id: 6, name: 'Cricket Tournament', category: 'Sports', icon: '🏏', description: 'Cricket • Team • Competition' },
]

function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [registered, setRegistered] = useState([])
  const [user, setUser] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleAuth(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error

        setMessage(
          data.session
            ? 'Account created successfully!'
            : 'Account created! Please check your email to confirm.'
        )
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error

        setMessage('Login successful!')
        setShowLogin(false)
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()
    if (error) setMessage(error.message)
    else setMessage('Logged out successfully.')
  }

  const filteredEvents = events.filter(event =>
    event.name.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'All' || event.category === category)
  )

  function toggleRegister(id) {
    if (!user) {
      setShowLogin(true)
      setMessage('Please login before registering.')
      return
    }

    setRegistered(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>Event<span>Sphere.</span></h2>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>
          <a href="#about">About</a>
        </div>
        {user ? (
          <button className="login-btn" onClick={handleLogout}>Logout</button>
        ) : (
          <button className="login-btn" onClick={() => {
            setIsSignup(false)
            setMessage('')
            setShowLogin(true)
          }}>Login / Sign Up</button>
        )}
      </nav>

      <section className="hero-section" id="home">
        <p className="tag">YOUR CAMPUS. YOUR COMMUNITY.</p>
        <h1>Discover Events.<br /><span>Create Memories.</span></h1>
        <p className="hero-text">
          Find exciting college events, connect with students
          and make every moment count.
        </p>
        <a href="#events" className="explore-btn">Explore Events →</a>
      </section>

      <section className="events" id="events">
        <p className="tag">WHAT'S HAPPENING</p>
        <h2>Explore Upcoming Events</h2>

        <input
          className="event-search"
          placeholder="Search events..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="filters">
          {['All', 'Technology', 'Music', 'Sports'].map(item => (
            <button
              key={item}
              className={category === item ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="event-grid">
          {filteredEvents.map(event => (
            <div className="event-card" key={event.id}>
              <div className="event-icon">{event.icon}</div>
              <h3>{event.name}</h3>
              <p>{event.description}</p>
              <button onClick={() => toggleRegister(event.id)}>
                {registered.includes(event.id) ? '✓ Registered' : 'Register Now →'}
              </button>
            </div>
          ))}
        </div>

        {filteredEvents.length === 0 && <p>No events found.</p>}
      </section>

      <footer id="about">
        © 2026 EventSphere. Made for campus communities.
      </footer>

      {showLogin && (
        <div className="auth-overlay">
          <div className="auth-box">
            <button className="auth-close" onClick={() => setShowLogin(false)}>✕</button>
            <h2>{isSignup ? 'Create Account' : 'Welcome Back'}</h2>
            <p>{isSignup ? 'Join the EventSphere community.' : 'Login to explore and register for events.'}</p>

            <form onSubmit={handleAuth}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password (minimum 6 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={6}
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Please wait...' : isSignup ? 'Sign Up' : 'Login'}
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

            <p className="auth-switch">
              {isSignup ? 'Already have an account?' : "Don't have an account?"}
              <button onClick={() => {
                setIsSignup(!isSignup)
                setMessage('')
              }}>
                {isSignup ? ' Login' : ' Sign Up'}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
