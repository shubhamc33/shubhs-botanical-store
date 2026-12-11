import React from 'react';
import { Link } from 'react-router-dom';

export default function PaymentPage() {
  return (
    <main className="page-shell" style={{ maxWidth: 720 }}>
      <section className="form-card">
        <div className="eyebrow">Payment Information</div>
        <h1 className="page-title">
          Payment <em>Methods.</em>
        </h1>
        <p className="muted">
          Shubh&apos;s Botanical Atelier currently accepts <strong>Cash on Delivery</strong> for all orders.
          Online UPI and Card payments will be enabled once the merchant payment gateway is activated.
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <Link className="primary-btn" to="/checkout">
            Return to Checkout
          </Link>
          <Link className="outline-btn" to="/orders">
            Track My Orders
          </Link>
        </div>
      </section>
    </main>
  );
}
