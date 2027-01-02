import React from 'react';
import { Package, Pencil, Trash2 } from 'lucide-react';

export default function ProductCard({ product, onEdit, onDelete }) {
  return (
    <div className="product-card">
      <div className="product-thumb">
        {product.image_path ? (
          <img src={product.image_path} alt={product.product_name} />
        ) : (
          <Package size={24} />
        )}
      </div>
      <div className="product-info">
        <div className="product-name">{product.product_name}</div>
        <div className="product-price">
          {Number(product.price).toLocaleString('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
          })}
        </div>
        <div className="product-stock">Stok: {product.stock}</div>
      </div>
      <div className="product-actions">
        <button
          id={`edit-product-${product.id}`}
          className="icon-btn-sm"
          type="button"
          onClick={() => onEdit(product)}
          aria-label="Edit produk"
        >
          <Pencil size={15} />
        </button>
        <button
          id={`delete-product-${product.id}`}
          className="icon-btn-sm danger"
          type="button"
          onClick={() => onDelete(product.id)}
          aria-label="Hapus produk"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
