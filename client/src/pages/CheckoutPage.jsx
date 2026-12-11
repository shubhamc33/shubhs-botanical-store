import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api, money } from '../utils/api';

export default function CheckoutPage() {
  const { cart, user, clearCart, refreshProducts } = useStore();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0);
  const total = subtotal + (giftWrap ? 149 : 0);

  if (!user) {
    return (
      <main className="page-shell">
        <div className="panel" style={{ maxWidth: 520, margin: 'auto', textAlign: 'center' }}>
          <h2>Sign in to complete your order</h2>
          <p className="muted">Please sign in or create an account to place your plant order.</p>
          <Link className="primary-btn" to="/login?next=/checkout">
            Sign in →
          </Link>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (address.trim().length < 10) {
      setError('Please enter a complete shipping address (at least 10 characters).');
      return;
    }
    if (paymentMethod !== 'cash_on_delivery') {
      setError('Online UPI and Card gateways are pending merchant activation. Please select Cash on Delivery.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shipping_address: address.trim(),
          payment_method: paymentMethod,
          gift_wrap: giftWrap,
          gift_message: giftMessage.trim(),
          items: cart.map((i) => ({ product_id: Number(i.id), quantity: Number(i.quantity) }))
        })
      });
      clearCart();
      await refreshProducts();
      navigate(`/orders?placed=${res.order_id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="eyebrow">The journey home</div>
      <h1 className="page-title">
        A few final <em>details.</em>
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'start' }}>
        <section className="form-card">
          <form onSubmit={handleSubmit}>
            <label htmlFor="shippingAddress">Full shipping address</label>
            <textarea
              id="shippingAddress"
              required
              minLength={10}
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / flat, street, area, city, state, PIN code"
            />

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={giftWrap}
                onChange={(e) => setGiftWrap(e.target.checked)}
                style={{ width: 'auto', margin: 0 }}
              />
              <span>Add signature botanical gift wrapping &amp; card (+₹149)</span>
            </label>

            {giftWrap && (
              <>
                <label htmlFor="giftMsg">Handwritten gift note (optional)</label>
                <input
                  id="giftMsg"
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Write a warm message for the recipient…"
                />
              </>
            )}

            <label>Payment method</label>
            <div style={{ display: 'grid', gap: 10, margin: '8px 0 16px' }}>
              <label style={{ display: 'flex', gap: 10, padding: 12, border: '1px solid var(--line)', borderRadius: 12, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="pm"
                  checked={paymentMethod === 'cash_on_delivery'}
                  onChange={() => setPaymentMethod('cash_on_delivery')}
                  style={{ width: 'auto', margin: 0 }}
                />
                <span>
                  <strong>Cash on Delivery</strong>
                  <br />
                  <small className="muted">Pay in cash when your plants arrive</small>
                </span>
              </label>

              <label style={{ display: 'flex', gap: 10, padding: 12, border: '1px solid var(--line)', borderRadius: 12, opacity: 0.7 }}>
                <input
                  type="radio"
                  name="pm"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  style={{ width: 'auto', margin: 0 }}
                />
                <span>
                  <strong>UPI</strong>
                  <br />
                  <small className="muted">Currently unavailable — merchant gateway pending activation</small>
                </span>
              </label>

              <label style={{ display: 'flex', gap: 10, padding: 12, border: '1px solid var(--line)', borderRadius: 12, opacity: 0.7 }}>
                <input
                  type="radio"
                  name="pm"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  style={{ width: 'auto', margin: 0 }}
                />
                <span>
                  <strong>Credit / Debit Card</strong>
                  <br />
                  <small className="muted">Currently unavailable — merchant gateway pending activation</small>
                </span>
              </label>
            </div>

            <button className="primary-btn" type="submit" disabled={submitting || cart.length === 0} style={{ width: '100%' }}>
              {submitting ? 'Securing your order…' : 'Place Cash on Delivery Order →'}
            </button>
            {error && <p className="form-message error">{error}</p>}
          </form>
        </section>

        <aside className="cart-summary">
          <div className="eyebrow">Order Summary</div>
          <h2 style={{ font: '600 28px var(--serif)', margin: '6px 0 16px' }}>Your chosen greens</h2>
          {cart.map((i) => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>{i.name} × {i.quantity}</span>
              <strong>{money(i.price * i.quantity)}</strong>
            </div>
          ))}
          {giftWrap && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>Botanical Gift Wrapping</span>
              <strong>₹149</strong>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--line)', fontSize: 18 }}>
            <strong>Total</strong>
            <strong style={{ color: 'var(--burgundy)' }}>{money(total)}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}
