import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import PlantModal from '../components/PlantModal';

export default function ProductsPage() {
  const { products, categories, loadingProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [query, setQuery] = useState('');
  const [modalPlant, setModalPlant] = useState(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return products.filter((p) => {
      const catMatch = selectedCat === 'all' || p.category_name === selectedCat;
      const text = `${p.product_name} ${p.botanical_name || ''} ${p.description || ''} ${p.category_name || ''}`.toLowerCase();
      return catMatch && (!q || text.includes(q));
    });
  }, [products, selectedCat, query]);

  const handleCat = (cat) => {
    setSelectedCat(cat);
    if (cat === 'all') setSearchParams({});
    else setSearchParams({ category: cat });
  };

  return (
    <main className="page-shell">
      <div className="eyebrow">Grown with intention</div>
      <h1 className="page-title">
        The living <em>collection.</em>
      </h1>
      <p className="muted">
        Explore all {products.length} curated plants with botanical names, care notes, and real-time nursery stock.
      </p>

      <div className="category-pills">
        <button className={`cat-pill ${selectedCat === 'all' ? 'active' : ''}`} onClick={() => handleCat('all')}>
          All Plants ({products.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.category_id}
            className={`cat-pill ${selectedCat === c.category_name ? 'active' : ''}`}
            onClick={() => handleCat(c.category_name)}
          >
            {c.category_name}
          </button>
        ))}
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by plant name, botanical name, or care note…"
        style={{ maxWidth: 460 }}
      />

      {loadingProducts ? (
        <p className="muted">Loading plants…</p>
      ) : filtered.length === 0 ? (
        <p className="muted">No plants matched your search.</p>
      ) : (
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard key={p.product_id} product={p} onInspect={setModalPlant} />
          ))}
        </div>
      )}

      <PlantModal product={modalPlant} onClose={() => setModalPlant(null)} />
    </main>
  );
}
