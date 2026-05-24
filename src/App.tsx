import { useState } from 'react';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import './styles/global.css';

// ─── Auth Page ───────────────────────────────────────────────────────────────
import LoginForm from './components/LoginForm';

type DashTab = 'students' | 'register';
type AuthTab = 'login' | 'register';

export default function App() {
  const [isLoggedIn, setIsLoggedIn]   = useState(false);
  const [loggedInId, setLoggedInId]   = useState('');
  const [authTab, setAuthTab]         = useState<AuthTab>('login');
  const [dashTab, setDashTab]         = useState<DashTab>('students');
  const [refreshKey, setRefreshKey]   = useState(0);

  const handleLoginSuccess = (studentId: string) => {
    setIsLoggedIn(true);
    setLoggedInId(studentId);
    setDashTab('students');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoggedInId('');
    setAuthTab('login');
  };

  // ── Not logged in → show Auth page (Login OR Register tabs) ───────────────
  if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-container" style={{ maxWidth: 480 }}>

          {/* Logo */}
          <div className="login-logo">
            <div className="login-logo-icon">🎓</div>
            <h1>Student Management</h1>
            <p>Secure system with 2-level AES-256 encryption</p>
          </div>

          {/* Login / Register tab switcher */}
          <div className="tabs" style={{ width: '100%', marginBottom: '1.25rem' }}>
            <button
              className={`tab-btn ${authTab === 'login' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setAuthTab('login')}
            >
              🔑 Login
            </button>
            <button
              className={`tab-btn ${authTab === 'register' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setAuthTab('register')}
            >
              ➕ Register
            </button>
          </div>

          {/* Login Panel */}
          {authTab === 'login' && (
            <div className="login-card">
              <div className="encryption-badge">
                <span>🔐</span>
                <span>AES-256 · 2-Level Encryption Active</span>
              </div>
              <LoginForm onLoginSuccess={handleLoginSuccess} embedded />
              <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                No account yet?{' '}
                <button
                  onClick={() => setAuthTab('register')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', padding: 0 }}
                >
                  Register here →
                </button>
              </p>
            </div>
          )}

          {/* Register Panel */}
          {authTab === 'register' && (
            <div className="login-card">
              <div className="encryption-badge">
                <span>🔐</span>
                <span>Data encrypted before transmission</span>
              </div>
              <StudentForm
                onSuccess={() => {
                  setAuthTab('login');
                }}
                successMessage="Registered! Please log in with your new credentials."
                submitLabel="Register Account"
              />
              <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Already have an account?{' '}
                <button
                  onClick={() => setAuthTab('login')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', padding: 0 }}
                >
                  Login here →
                </button>
              </p>
            </div>
          )}

          {/* Encryption info strip */}
          <div style={{ marginTop: '1.25rem', padding: '10px 14px', background: 'rgba(79,110,247,0.05)', border: '1px solid rgba(79,110,247,0.12)', borderRadius: 8, fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', lineHeight: 1.7 }}>
            Write: Plaintext → enc(L1)[Frontend] → enc(L2)[Backend] → MongoDB<br />
            Read: &nbsp;MongoDB → dec(L2)[Backend] → dec(L1)[Frontend] → Display
          </div>
        </div>
      </div>
    );
  }

  // ── Logged in → Dashboard ──────────────────────────────────────────────────
  return (
    <div className="app-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="navbar-brand-icon">🎓</div>
          Student Management System
        </div>

        <div className="navbar-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: '#4ade80' }}>
            <span>🔐</span>
            <span>2-Level AES Active</span>
          </div>
          <div className="navbar-user">
            <div className="navbar-user-avatar">A</div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              ID: {loggedInId.slice(-8)}
            </span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Manage student records with end-to-end 2-level AES-256 encryption
          </p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab-btn ${dashTab === 'students' ? 'active' : ''}`}
            onClick={() => setDashTab('students')}
          >
            📋 Student List
          </button>
          <button
            className={`tab-btn ${dashTab === 'register' ? 'active' : ''}`}
            onClick={() => setDashTab('register')}
          >
            ➕ Register Student
          </button>
        </div>

        {/* Tab Panels */}
        {dashTab === 'students' && (
          <div className="card" key={`list-${refreshKey}`}>
            <div className="card-header">
              <span className="card-title">🎓 All Students</span>
              <span className="enc-indicator" title="Decrypted in-browser via AES Level-1">
                🔓 Level-1 Decrypted
              </span>
            </div>
            <StudentList />
          </div>
        )}

        {dashTab === 'register' && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">➕ Register New Student</span>
              <span className="enc-indicator" title="Encrypted before transmission">
                🔐 Level-1 Encrypted
              </span>
            </div>
            <StudentForm
              onSuccess={() => {
                setRefreshKey((k) => k + 1);
                setDashTab('students');
              }}
              submitLabel="Register Student"
            />
          </div>
        )}

        {/* Encryption Info Footer */}
        <div style={{ marginTop: '2rem', padding: '1.25rem 1.5rem', background: 'rgba(79,110,247,0.05)', border: '1px solid rgba(79,110,247,0.15)', borderRadius: 'var(--radius-md)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', fontSize: '0.8rem' }}>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>📤 Write Path</div>
            <div style={{ fontFamily: 'var(--font-mono)', color: '#7a9ef8', lineHeight: 1.8 }}>
              Plaintext<br />→ AES enc(Level 1) <span style={{ color: 'var(--text-muted)' }}>[frontend]</span><br />→ AES enc(Level 2) <span style={{ color: 'var(--text-muted)' }}>[backend]</span><br />→ MongoDB Storage
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>📥 Read Path</div>
            <div style={{ fontFamily: 'var(--font-mono)', color: '#7a9ef8', lineHeight: 1.8 }}>
              MongoDB Storage<br />→ AES dec(Level 2) <span style={{ color: 'var(--text-muted)' }}>[backend]</span><br />→ AES dec(Level 1) <span style={{ color: 'var(--text-muted)' }}>[frontend]</span><br />→ Plaintext Display
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>🔑 Key Separation</div>
            <div style={{ fontFamily: 'var(--font-mono)', color: '#7a9ef8', lineHeight: 1.8 }}>
              Frontend key: VITE env<br />Backend key: Server env<br />Auth: SHA-256 hashes<br />Algorithm: AES-256-CBC
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}