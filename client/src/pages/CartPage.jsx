import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { money } from '../utils/api';

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart } = useStore();
  const total = cart.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0);
  const count = cart.reduce((s, i) => s + Number(i.quantity), 0);

  return (
    <main className="page-shell">
      <div className="eyebrow">Almost home</div>
      <h1 className="page-title">
        Your little green <em>basket.</em>
      </h1>

      {cart.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Your basket is empty.</h2>
          <p className="muted">There is a plant waiting to make your space feel more like home.</p>
          <Link className="primary-btn" to="/products">
            Explore the collection
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
          <section className="panel" style={{ display: 'grid', gap: 18 }}>
            {cart.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '88px 1fr auto',
                  gap: 16,
                  alignItems: 'center',
                  paddingBottom: 16,
                  borderBottom: '1px solid var(--line)'
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: 88, height: 96, objectFit: 'cover', borderRadius: 12 }}
                />
                <div>
                  <div className="eyebrow" style={{ fontSize: 10 }}>{item.category}</div>
                  <h3 style={{ font: '600 20px var(--serif)', margin: '2px 0' }}>{item.name}</h3>
                  <div className="muted" style={{ fontSize: 13 }}>{money(item.price)} each</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                    <button className="outline-btn" style={{ padding: '4px 12px' }} onClick={() => updateCartQty(item.id, -1)}>
                      −
                    </button>
                    <strong>{item.quantity}</strong>
                    <button className="outline-btn" style={{ padding: '4px 12px' }} onClick={() => updateCartQty(item.id, 1)}>
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--burgundy)', fontWeight: 600, marginLeft: 8 }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <strong style={{ font: '700 18px var(--serif)', color: 'var(--burgundy)' }}>
                  {money(item.price * item.quantity)}
                </strong>
              </div>
            ))}
          </section>

          <aside className="cart-summary">
            <div className="eyebrow">Summary</div>
            <h2 style={{ font: '600 28px var(--serif)', margin: '6px 0 16px' }}>Your selection</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span>Plants ({count})</span>
              <strong>{money(total)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <span>Delivery</span>
              <strong>Complimentary</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--line)', fontSize: 18 }}>
              <strong>Total</strong>
              <strong style={{ color: 'var(--burgundy)' }}>{money(total)}</strong>
            </div>
            <Link className="primary-btn" to="/checkout" style={{ width: '100%', marginTop: 18 }}>
              Continue to checkout →
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
