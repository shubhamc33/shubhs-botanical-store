import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import PlantModal from '../components/PlantModal';

const SPACES = [
  { name: 'Living room', note: 'Statement foliage & bright indirect corners' },
  { name: 'Bedroom', note: 'Calming, oxygen-releasing & low-maintenance greens' },
  { name: 'Office', note: 'Desk-friendly & resilient under indoor lighting' },
  { name: 'Balcony', note: 'Sun-loving succulents & fragrant blooms' },
  { name: 'Study room', note: 'Compact companions for focus & clarity' },
  { name: 'Small apartments', note: 'Space-smart plants that thrive anywhere' }
];

export default function SpacesPage() {
  const { products } = useStore();
  const [selectedSpace, setSelectedSpace] = useState('Living room');
  const [modalPlant, setModalPlant] = useState(null);

  const filtered = products.filter((p) =>
    (p.space_categories || '').toLowerCase().includes(selectedSpace.toLowerCase())
  );

  const activeInfo = SPACES.find((s) => s.name === selectedSpace);

  return (
    <main className="page-shell">
      <div className="eyebrow">Curated by Light &amp; Room</div>
      <h1 className="page-title">
        Shop by <em>Space.</em>
      </h1>
      <p className="muted">{activeInfo?.note}</p>

      <div className="category-pills">
        {SPACES.map((s) => (
          <button
            key={s.name}
            className={`cat-pill ${selectedSpace === s.name ? 'active' : ''}`}
            onClick={() => setSelectedSpace(s.name)}
          >
            {s.name}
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
