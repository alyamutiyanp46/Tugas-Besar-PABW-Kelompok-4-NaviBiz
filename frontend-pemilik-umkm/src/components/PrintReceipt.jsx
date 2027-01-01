import React from 'react';
import { createPortal } from 'react-dom';
import './PrintReceipt.css';

const rupiah = (amount) => 'Rp ' + Number(amount || 0).toLocaleString('id-ID');

export default function PrintReceipt({ receipt }) {
  return createPortal(
    <div className="print-receipt">
      <h1>{receipt.storeName}</h1>
      <p>Struk Penjualan</p>
      <p>{new Date(receipt.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>
      <hr />
      {receipt.items.map((item) => (
        <div className="print-receipt-item" key={item.product_id}>
          <strong>{item.name}</strong>
          <div><span>{item.quantity} × {rupiah(item.price)}</span><span>{rupiah(item.quantity * item.price)}</span></div>
        </div>
      ))}
      <hr />
      <div className="print-receipt-total"><strong>Total</strong><strong>{rupiah(receipt.total)}</strong></div>
      <p>Pembayaran: Tunai</p>
      <hr />
      <p>Terima kasih atas kunjungan Anda.</p>
    </div>,
    document.body,
  );
}