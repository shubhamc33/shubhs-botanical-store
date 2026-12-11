import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api } from '../utils/api';

export default function LoginPage() {
  const { setSession } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setSession(data);
      const next = searchParams.get('next');
      if (next && next.startsWith('/')) navigate(next);
      else navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell" style={{ maxWidth: 480 }}>
      <section className="form-card">
        <div className="eyebrow">Welcome back</div>
        <h1 className="page-title" style={{ fontSize: 38 }}>
          Sign <em>in.</em>
        </h1>
        <form onSubmit={handleSubmit}>
          <label htmlFor="loginEmail">Email address</label>
          <input
            id="loginEmail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <label htmlFor="loginPassword">Password</label>
          <input
            id="loginPassword"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
          />
          <button className="primary-btn" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Signing in…' : 'Sign in →'}
          </button>
          {error && <p className="form-message error">{error}</p>}
        </form>
        <p className="muted" style={{ marginTop: 16 }}>
          New to Shubh&apos;s? <Link to="/register" style={{ textDecoration: 'underline' }}>Create an account</Link>
        </p>
      </section>
    </main>
  );
}
