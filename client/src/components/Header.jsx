import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const { user, logout, cart } = useStore();
  const navigate = useNavigate();
  const cartCount = cart.reduce((s, i) => s + Number(i.quantity || 0), 0);

  return (
    <header className="site-header">
      <div className="navbar">
        <Link className="logo" to="/">
          <span>Shubh&apos;s</span>
          <span className="logo-tag">botanicals</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/products">Collection</NavLink>
          <NavLink to="/care-guide">Care Guide</NavLink>
          <NavLink to="/gifts">Gifts</NavLink>
          <NavLink to="/spaces">Shop by Space</NavLink>
          <NavLink to="/orders">Track Orders</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin">Studio</NavLink>}
          {user ? (
            <button
              className="link-btn"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Sign out ({user.name.split(' ')[0]})
            </button>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
          <Link className="cart-pill" to="/cart">
            Basket ({cartCount})
          </Link>
        </nav>
      </div>
    </header>
  );
}
