import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <div className="footer-inner">
        <div>
          <Link className="logo" to="/">
            <span>Shubh&apos;s</span>
            <span className="logo-tag">botanicals</span>
          </Link>
          <p style={{ marginTop: 10, opacity: 0.85 }}>
            Thoughtfully grown indoor plants, succulents, and serene foliage for spaces filled with warmth.
          </p>
        </div>

        <div className="footer-col">
          <h4 style={{ fontFamily: 'var(--serif)', fontSize: 19, margin: '0 0 10px' }}>Explore</h4>
          <div className="footer-links">
            <Link to="/products">All 30 Plants</Link>
            <Link to="/care-guide">Plant Care Guide</Link>
            <Link to="/gifts">Gift Collection</Link>
            <Link to="/spaces">Shop by Space</Link>
          </div>
        </div>

        <div className="footer-col">
          <h4 style={{ fontFamily: 'var(--serif)', fontSize: 19, margin: '0 0 10px' }}>Atelier &amp; Orders</h4>
          <div className="footer-links">
            <Link to="/cart">Your Basket</Link>
            <Link to="/orders">Order Tracking</Link>
            <Link to="/login">My Account</Link>
          </div>
        </div>
      </div>

      <div className="copyright">
        <span>© {new Date().getFullYear()} SHUBH&apos;S BOTANICAL ATELIER · ALL RIGHTS RESERVED.</span>
        <span>
          Curated &amp; Crafted by <span className="creator-name">Shubham Chourasiya</span>
        </span>
      </div>
    </footer>
  );
}
