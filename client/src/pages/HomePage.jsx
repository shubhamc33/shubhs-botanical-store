import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import PlantModal from '../components/PlantModal';

export default function HomePage() {
  const { products, categories, loadingProducts } = useStore();
  const [selectedCat, setSelectedCat] = useState('all');
  const [modalPlant, setModalPlant] = useState(null);

  const filtered = selectedCat === 'all'
    ? products.slice(0, 8)
    : products.filter((p) => p.category_name === selectedCat).slice(0, 8);

  return (
    <main>
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="eyebrow" style={{ color: 'var(--gold)' }}>
            Shubh&apos;s Botanical Atelier · 30 Living Species
          </div>
          <h1>
            Let life<br />take <em>root.</em>
          </h1>
          <span className="hero-script">a softer kind of living</span>
          <p>
            Hand-picked indoor plants, sunlit succulents, and calming blooms—grown to bring quiet poetry into every corner of your home.
          </p>
          <div className="hero-actions">
            <Link className="primary-btn" to="/products">
              Explore all 30 plants ↗
            </Link>
            <Link className="outline-btn" to="/spaces">
              Shop by Space
            </Link>
          </div>
        </div>
        <div className="hero-image-card">
          <img src="/images/hero-botanical.jpg" alt="Sunlit botanical conservatory" />
        </div>
      </section>

      <section className="page-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="eyebrow">The greenhouse edit</div>
            <h2 className="page-title" style={{ fontSize: 38 }}>
              Little things that <em>grow on you.</em>
            </h2>
          </div>
          <Link className="outline-btn" to="/products">
            View all {products.length} plants ↗
          </Link>
        </div>

        <div className="category-pills">
          <button
            className={`cat-pill ${selectedCat === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCat('all')}
          >
            All Plants
          </button>
          {categories.map((c) => (
            <button
              key={c.category_id}
              className={`cat-pill ${selectedCat === c.category_name ? 'active' : ''}`}
              onClick={() => setSelectedCat(c.category_name)}
            >
              {c.category_name}
            </button>
          ))}
        </div>

        {loadingProducts ? (
          <p className="muted">Loading botanical collection…</p>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => (
              <ProductCard key={p.product_id} product={p} onInspect={setModalPlant} />
            ))}
          </div>
        )}
      </section>

      <PlantModal product={modalPlant} onClose={() => setModalPlant(null)} />
    </main>
  );
}
