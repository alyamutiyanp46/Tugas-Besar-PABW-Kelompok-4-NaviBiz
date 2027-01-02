import React from 'react';

export default function BrandLogo({ variant = 'dark', mark = false, className = '' }) {
  const source = mark ? '/brand/navibiz-mark.png' : '/brand/navibiz-logo-' + variant + '.png';
  const classes = 'navibiz-brand-logo ' + (mark ? 'navibiz-brand-mark ' : '') + className;
  return <img className={classes.trim()} src={source} alt="NaviBiz" />;
}
