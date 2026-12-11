import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { plantImage } from '../utils/api';

export default function CareGuidePage() {
  const { products, addToCart } = useStore();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');

  const filtered = products.filter((p) => {
    const q = search.toLowerCase().trim();
    const matchText = !q || `${p.product_name} ${p.botanical_name || ''}`.toLowerCase().includes(q);
    const matchDiff = difficulty === 'all' || (p.difficulty || '').toLowerCase() === difficulty.toLowerCase();
    return matchText && matchDiff;
  });

  return (
    <main className="page-shell">
      <div className="eyebrow">Botanical Care Atelier</div>
      <h1 className="page-title">
        Plant Care <em>Guide.</em>
      </h1>
      <p className="muted">
        Detailed sunlight, watering, soil, humidity, common mistakes, and seasonal tips for every plant in our greenhouse.
      </p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '18px 0 28px' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search plant care by name…"
          style={{ maxWidth: 340, margin: 0 }}
        />
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          style={{ maxWidth: 200, margin: 0 }}
        >
          <option value="all">All difficulties</option>
          <option value="Effortless">Effortless</option>
          <option value="Easy">Easy</option>
          <option value="Moderate">Moderate</option>
        </select>
      </div>

      <div style={{ display: 'grid', gap: 20 }}>
        {filtered.map((p) => (
          <article
            key={p.product_id}
            className="panel"
            style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 22, alignItems: 'start' }}
          >
            <img
              src={plantImage(p)}
              alt={p.product_name}
              style={{ width: 160, height: 180, objectFit: 'cover', borderRadius: 14 }}
            />
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <span className="eyebrow">{p.difficulty || 'Easy'} Care</span>
                  <h2 style={{ font: '600 26px/1.1 var(--serif)', margin: '4px 0' }}>{p.product_name}</h2>
                  <div className="botanical-latin">{p.botanical_name}</div>
                </div>
                <button className="outline-btn" onClick={() => addToCart(p)}>
                  Add to basket ＋
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 12, fontSize: 13 }}>
                <div><strong>☀ Sunlight:</strong> {p.sunlight || 'Bright indirect light'}</div>
                <div><strong>💧 Watering:</strong> {p.watering || 'Weekly'}</div>
                <div><strong>🪴 Soil:</strong> {p.soil || 'Well-draining mix'}</div>
                <div><strong>💨 Humidity:</strong> {p.humidity || 'Moderate'}</div>
              </div>
              {p.common_mistakes && (
                <p style={{ fontSize: 13, margin: '10px 0 4px', color: 'var(--burgundy)' }}>
                  <strong>Common mistake to avoid:</strong> {p.common_mistakes}
                </p>
              )}
              {p.seasonal_tips && (
                <p style={{ fontSize: 13, margin: 0, color: 'var(--muted)' }}>
                  <strong>Seasonal tip:</strong> {p.seasonal_tips}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
