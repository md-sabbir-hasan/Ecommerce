// src/config/storeConfig.js — Configurable storefront defaults
export const storeConfig = {
  appName: import.meta.env.VITE_APP_NAME || 'E-commerce Store',
  tagline: 'Quality products delivered across Bangladesh with Cash on Delivery.',
  hero: {
    badge: 'Cash on Delivery Available',
    title: 'Everyday Essentials,',
    highlight: 'Delivered to Your Door',
    subtitle:
      'Browse our curated catalog with transparent pricing, verified stock, and fast delivery inside and outside Dhaka.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Track Order',
  },
  benefits: [
    {
      id: 'cod',
      title: 'Cash on Delivery',
      description: 'Pay conveniently when your order arrives at your doorstep.',
    },
    {
      id: 'delivery',
      title: 'Nationwide Delivery',
      description: 'Reliable shipping across Dhaka and all districts in Bangladesh.',
    },
    {
      id: 'transparent',
      title: 'Transparent Pricing',
      description: 'Clear product pricing, discounts, and delivery charges upfront.',
    },
  ],
  bdDistricts: [
    'Dhaka', 'Chattogram', 'Gazipur', 'Narayanganj', 'Sylhet', 'Rajshahi',
    'Khulna', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Bogura',
  ],
}
