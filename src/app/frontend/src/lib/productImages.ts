import { Product } from '@/types';

const categoryImageQueries: Record<string, string> = {
  'Rice & Grains': 'rice-grains',
  'Pulses & Dal': 'lentils-dal',
  'Pulses & Lentils': 'lentils',
  'Oil & Ghee': 'cooking-oil',
  'Sugar & Salt': 'sugar-salt',
  'Sugar & Sweeteners': 'sugar-honey',
  Spices: 'indian-spices',
  'Tea, Coffee & Beverages': 'tea-coffee-drinks',
  'Dry Fruits & Nuts': 'nuts-dry-fruits',
  Beverages: 'drinks',
  'Biscuits & Snacks': 'snacks',
  'Instant Foods': 'instant-food',
  Bakery: 'bread-bakery',
  'Bakery Items': 'bread-bakery',
  Dairy: 'milk-dairy',
  'Dairy Products': 'milk-dairy',
  'Pickles & Sauces': 'sauce-pickle',
  'Ready-to-Eat': 'ready-meal',
  'Baby Care': 'baby-products',
  'Baby Products': 'baby-products',
  'Personal Care': 'personal-care',
  'Cleaning Products': 'cleaning-products',
  'Cleaning & Household': 'cleaning-products',
  'Household Items': 'household-items',
  'Stationery & Miscellaneous': 'stationery',
  'Frozen Foods': 'frozen-food',
  'Fresh Produce': 'fresh-produce',
  'Puja Items': 'incense-puja',
  'Puja & Religious Items': 'incense',
  'Seasonal Items': 'festival-supplies',
  'Premium Products': 'gourmet-food',
};

export function getProductImage(product: Product) {
  const categoryName = product.category?.name;
  const query = categoryName ? categoryImageQueries[categoryName] : undefined;
  const imageQuery = query || product.productName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return `https://loremflickr.com/320/240/${encodeURIComponent(imageQuery)}?lock=${Math.abs(hashProductId(product.id))}`;
}

function hashProductId(id: string) {
  return id.split('').reduce((hash, char) => ((hash << 5) - hash + char.charCodeAt(0)) | 0, 0);
}
