import React from 'react';
import { money, plantImage } from '../utils/api';
import { useStore } from '../context/StoreContext';

export default function PlantModal({ product, onClose }) {
  const { addToCart } = useStore();
  if (!product) return null;

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(42, 41, 24, 0.62)',
        backdropFilter: 'blur(6px)',
        zIndex: 120,
        display: 'grid',
        placeItems: 'center',
        padding: 20
      }}
    >
      <div
        className="panel"
        style={{
          maxWidth: 860,
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            border: '1px solid var(--line)',
            background: 'var(--cream)',
            borderRadius: '50%',
            width: 34,
            height: 34
          }}
        >
          ✕
        </button>

        <div style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--cream)' }}>
          <img
            src={plantImage(product)}
            alt={product.product_name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 300 }}
          />
        </div>

        <div>
          <div className="eyebrow">{product.category_name}</div>
          <h2 style={{ font: '600 32px/1.1 var(--serif)', margin: '6px 0 4px', color: 'var(--forest-deep)' }}>
            {product.product_name}
          </h2>
          {product.botanical_name && <div className="botanical-latin">{product.botanical_name}</div>}
          <p className="muted" style={{ fontSize: 13.5 }}>{product.description}</p>

          <div style={{ display: 'grid', gap: 8, margin: '14px 0', fontSize: 13 }}>
            <div><strong>Sunlight:</strong> {product.sunlight || 'Bright indirect light'}</div>
            <div><strong>Watering:</strong> {product.watering || 'Weekly'}</div>
            <div><strong>Soil:</strong> {product.soil || 'Well-draining potting mix'}</div>
            <div><strong>Humidity:</strong> {product.humidity || 'Moderate'}</div>
            <div><strong>Difficulty:</strong> {product.difficulty || 'Easy'}</div>
            {product.common_mistakes && (
              <div><strong>Avoid:</strong> {product.common_mistakes}</div>
            )}
            {product.seasonal_tips && (
              <div><strong>Seasonal Tip:</strong> {product.seasonal_tips}</div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0' }}>
            <span className="price" style={{ fontSize: 24 }}>{money(product.price)}</span>
            <span className="stock">{Number(product.stock) > 0 ? `${product.stock} in nursery` : 'Sold out'}</span>
          </div>

          <button
            className="primary-btn"
            style={{ width: '100%' }}
            disabled={Number(product.stock) <= 0}
            onClick={() => {
              addToCart(product);
              onClose();
            }}
          >
            Add to basket ＋
          </button>
        </div>
      </div>
    </div>
  );
}
