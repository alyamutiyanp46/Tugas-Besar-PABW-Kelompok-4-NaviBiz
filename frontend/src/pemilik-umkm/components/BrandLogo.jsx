import React from 'react';
import { Store } from 'lucide-react';

export default function BrandLogo({ className = '' }) {
  return (
    <div className={`login-brand ${className}`.trim()}>
      <div className="login-logo-box">
        <Store size={24} strokeWidth={2.5} />
      </div>
      <div className="login-logo-text">NaviBiz</div>
    </div>
  );
}
