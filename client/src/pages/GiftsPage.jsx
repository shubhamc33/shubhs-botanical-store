import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import PlantModal from '../components/PlantModal';

const GIFT_COLLECTIONS = [
  'Housewarming gifts',
  'Birthday plant gifts',
  'Office gifts',
  'Beginner-friendly plant gifts',
  'Premium plant collections'
];

export default function GiftsPage() {
  const { products } = useStore();
  const [selectedGift, setSelectedGift] = useState('Housewarming gifts');
  const [modalPlant, setModalPlant] = useState(null);

  const filtered = products.filter((p) =>
    (p.gift_collections || '').toLowerCase().includes(selectedGift.toLowerCase())
  );

  return (
    <main className="page-shell">
      <div className="eyebrow">Thoughtful Living Gifts</div>
      <h1 className="page-title">
        Gift <em>Collection.</em>
      </h1>
      <p className="muted">
        Curated botanical gifts for every milestone. Add signature botanical gift wrapping &amp; a handwritten note at checkout.
      </p>

      <div className="category-pills">
        {GIFT_COLLECTIONS.map((g) => (
          <button
            key={g}
            className={`cat-pill ${selectedGift === g ? 'active' : ''}`}
            onClick={() => setSelectedGift(g)}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="product-grid">
        {filtered.map((p) => (
          <ProductCard key={p.product_id} product={p} onInspect={setModalPlant} />
        ))}
      </div>

      <PlantModal product={modalPlant} onClose={() => setModalPlant(null)} />
    </main>
  );
}
