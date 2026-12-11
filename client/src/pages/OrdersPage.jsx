import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api, money, plantImage } from '../utils/api';

const STAGES = [
  { key: 'pending', label: 'Order placed' },
  { key: 'confirmed', label: 'Order confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' }
];

export default function OrdersPage() {
  const { user } = useStore();
  const [searchParams] = useSearchParams();
  const placedId = searchParams.get('placed');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api('/orders/mine')
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <main className="page-shell">
        <div className="panel" style={{ maxWidth: 520, margin: 'auto', textAlign: 'center' }}>
          <h2>Sign in to track your orders</h2>
          <p className="muted">View live order status and delivery details.</p>
          <Link className="primary-btn" to="/login?next=/orders">
            Sign in →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="eyebrow">Your Botanical Story</div>
      <h1 className="page-title">
        Orders &amp; <em>Tracking.</em>
      </h1>

      {placedId && (
        <div className="panel" style={{ marginBottom: 20, borderColor: 'var(--forest)', background: 'var(--sage-soft)' }}>
          <strong>Order #{placedId} confirmed!</strong> Your Cash on Delivery order has been placed and is being prepared.
        </div>
      )}

      {loading ? (
        <p className="muted">Loading your orders…</p>
      ) : error ? (
        <p className="form-message error">{error}</p>
      ) : orders.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: 48 }}>
          <h2>No orders yet.</h2>
          <p className="muted">Your first botanical delivery is only a few clicks away.</p>
          <Link className="primary-btn" to="/products">
            Explore the collection
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 22 }}>
          {orders.map((o) => {
            const currentIdx = STAGES.findIndex((s) => s.key === o.order_status);
            const isCancelled = o.order_status === 'cancelled';

            return (
              <article key={o.order_id} className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div className="eyebrow">Order #{o.order_id}</div>
                    <div className="muted" style={{ fontSize: 13 }}>
                      Placed on {new Date(o.order_date).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ font: '700 22px var(--serif)', color: 'var(--burgundy)' }}>
                      {money(o.total_amount)}
                    </strong>
                    <div className="muted" style={{ fontSize: 12, textTransform: 'uppercase' }}>
                      {o.payment_method?.replace(/_/g, ' ')} · {o.order_status?.replace(/_/g, ' ')}
                    </div>
                  </div>
                </div>

                {!isCancelled ? (
                  <div className="tracking-stepper">
                    {STAGES.map((stage, idx) => {
                      const cls = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : '';
                      return (
                        <div key={stage.key} className={`track-step ${cls}`}>
                          {stage.label}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="form-message error">This order was cancelled.</p>
                )}

                <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
                  {(o.items || []).map((item) => (
                    <div key={item.product_id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={plantImage(item)}
                        alt={item.product_name}
                        style={{ width: 52, height: 56, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <div>
                        <strong>{item.product_name}</strong>
                        <div className="muted" style={{ fontSize: 12.5 }}>
                          {item.quantity} × {money(item.unit_price)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="muted" style={{ fontSize: 13, marginTop: 12 }}>
                  <strong>Deliver to:</strong> {o.shipping_address}
                  {o.gift_wrap ? ' · 🎁 Gift Wrapped' : ''}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
