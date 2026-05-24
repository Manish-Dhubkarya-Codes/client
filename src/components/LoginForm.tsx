import { useState } from 'react';
import { loginApi } from '../api/studentApi';
import { hashForAuth } from '../utils/crypto';

interface LoginFormProps {
  onLoginSuccess: (studentId: string) => void;
  embedded?: boolean; // when true, renders without outer page wrapper
}

interface FormErrors {
  email?: string;
  password?: string;
}

const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function LoginForm({ onLoginSuccess, embedded = false }: LoginFormProps) {
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [errors, setErrors]             = useState<FormErrors>({});
  const [apiError, setApiError]         = useState('');
  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!email.trim())          e.email    = 'Email is required';
    else if (!validateEmail(email)) e.email = 'Please enter a valid email';
    if (!password)              e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await loginApi(hashForAuth(email), hashForAuth(password));
      if (res.success) {
        onLoginSuccess(res.data._id);
      } else {
        setApiError(res.message || 'Login failed');
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setApiError(error.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const form = (
    <>
      {apiError && (
        <div className="alert alert-error">
          <span>⚠️</span> {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="student@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })); }}
            autoComplete="email"
          />
          {errors.email && <p className="form-error">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="form-group">
          <label className="form-label">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="......."
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
              autoComplete="current-password"
              style={{ paddingRight: 44 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(p => !p)}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14, padding: 4 }}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password}</p>}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={loading}
          style={{ marginTop: '0.5rem', padding: 12 }}
        >
          {loading ? <><span className="spinner" /> Authenticating…</> : '🔑 Sign In'}
        </button>
      </form>

      <div style={{ marginTop: '1rem', padding: '10px 12px', background: 'rgba(79,110,247,0.06)', borderRadius: 8, fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', lineHeight: 1.7 }}>
        <span style={{ color: 'var(--text-secondary)' }}>🔒 Login flow:</span><br />
        1. Frontend → SHA-256(email + password)<br />
        2. Hashes sent to backend (no plaintext)<br />
        3. Backend matches against stored hashes
      </div>
    </>
  );

  // When embedded inside App.tsx auth page — just return the form
  if (embedded) return form;

  // Standalone page (fallback, not currently used)
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-logo">
          <div className="login-logo-icon">🎓</div>
          <h1>Student Management</h1>
          <p>Secure system with 2-level AES encryption</p>
        </div>
        <div className="login-card">
          <div className="encryption-badge"><span>🔐</span><span>AES-256 · 2-Level Encryption Active</span></div>
          {form}
        </div>
      </div>
    </div>
  );
}