import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api } from '../utils/api';

export default function RegisterPage() {
  const { setSession } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password })
      });
      setSession(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell" style={{ maxWidth: 480 }}>
      <section className="form-card">
        <div className="eyebrow">Join the greenhouse</div>
        <h1 className="page-title" style={{ fontSize: 38 }}>
          Create <em>account.</em>
        </h1>
        <form onSubmit={handleSubmit}>
          <label htmlFor="regName">Full name</label>
          <input id="regName" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          <label htmlFor="regEmail">Email address</label>
          <input id="regEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <label htmlFor="regPhone">Phone (optional)</label>
          <input id="regPhone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />
          <label htmlFor="regPassword">Password (min 8 chars)</label>
          <input id="regPassword" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          <button className="primary-btn" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creating account…' : 'Create my account →'}
          </button>
          {error && <p className="form-message error">{error}</p>}
        </form>
        <p className="muted" style={{ marginTop: 16 }}>
          Already have an account? <Link to="/login" style={{ textDecoration: 'underline' }}>Sign in</Link>
        </p>
      </section>
    </main>
  );
}
