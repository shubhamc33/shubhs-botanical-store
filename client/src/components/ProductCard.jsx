import React from 'react';
import { money, plantImage } from '../utils/api';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product, onInspect }) {
  const { addToCart } = useStore();
  const outOfStock = Number(product.stock) <= 0;

  return (
    <article className="product-card">
      <div
        className="product-image-wrap"
        onClick={() => onInspect(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onInspect(product)}
      >
        <img
          loading="lazy"
          src={plantImage(product)}
          alt={product.product_name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/plants/monstera-deliciosa.jpg';
          }}
        />
        <span className="product-tag">{product.category_name || 'Living Plant'}</span>
      </div>

      <div className="product-info">
        <div className="eyebrow" style={{ fontSize: 10 }}>{product.category_name}</div>
        <h3>{product.product_name}</h3>
        {product.botanical_name && <div className="botanical-latin">{product.botanical_name}</div>}
        <p className="product-description">{product.description}</p>

        <div className="care-pills">
          {product.sunlight && <span className="care-pill">☀ {product.sunlight}</span>}
          {product.difficulty && <span className="care-pill">✦ {product.difficulty}</span>}
        </div>

        <div className="product-meta">
          <span className="price">{money(product.price)}</span>
          <span className="stock">{outOfStock ? 'Sold out' : `${product.stock} available`}</span>
        </div>

        <button
          className="primary-btn"
          disabled={outOfStock}
          onClick={() => addToCart(product)}
          style={{ width: '100%' }}
        >
          {outOfStock ? 'Out of Stock' : 'Add to basket ＋'}
        </button>
      </div>
    </article>
  );
}
