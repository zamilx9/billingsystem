import { PrismaClient, UnitType } from '@prisma/client';

const prisma = new PrismaClient();

type CatalogCategory = {
  name: string;
  products: string[];
  unitType?: UnitType;
};

const catalog: CatalogCategory[] = [
  {
    name: 'Rice & Grains',
    unitType: 'kg',
    products: [
      'Basmati Rice', 'Sona Masoori Rice', 'Kolam Rice', 'Brown Rice', 'Broken Rice',
      'Wheat', 'Atta', 'Maida', 'Suji/Rava', 'Poha', 'Murmura', 'Oats', 'Vermicelli',
    ],
  },
  {
    name: 'Pulses & Dal',
    unitType: 'kg',
    products: [
      'Toor Dal', 'Moong Dal', 'Urad Dal', 'Chana Dal', 'Masoor Dal', 'Rajma',
      'Kabuli Chana', 'Black Chana', 'Green Gram', 'Soya Chunks',
    ],
  },
  {
    name: 'Oil & Ghee',
    unitType: 'litre',
    products: [
      'Sunflower Oil', 'Groundnut Oil', 'Mustard Oil', 'Rice Bran Oil',
      'Coconut Oil', 'Sesame Oil', 'Ghee', 'Butter',
    ],
  },
  {
    name: 'Sugar & Salt',
    unitType: 'kg',
    products: ['Sugar', 'Brown Sugar', 'Jaggery', 'Salt', 'Rock Salt'],
  },
  {
    name: 'Spices',
    unitType: 'g',
    products: [
      'Turmeric Powder', 'Chilli Powder', 'Coriander Powder', 'Cumin Seeds', 'Mustard Seeds',
      'Black Pepper', 'Garam Masala', 'Cardamom', 'Cloves', 'Cinnamon', 'Bay Leaf',
      'Fennel Seeds', 'Ajwain', 'Hing', 'Tamarind',
    ],
  },
  {
    name: 'Tea, Coffee & Beverages',
    unitType: 'piece',
    products: [
      'Tea Powder', 'Green Tea', 'Coffee Powder', 'Instant Coffee', 'Boost',
      'Horlicks', 'Bournvita', 'Soft Drinks', 'Fruit Juices', 'Packaged Water',
    ],
  },
  {
    name: 'Biscuits & Snacks',
    unitType: 'piece',
    products: [
      'Marie Biscuits', 'Glucose Biscuits', 'Cream Biscuits', 'Cookies', 'Chips',
      'Namkeen', 'Mixture', 'Murukku', 'Popcorn',
    ],
  },
  {
    name: 'Instant Foods',
    unitType: 'piece',
    products: [
      'Maggi Noodles', 'Yippee Noodles', 'Pasta', 'Macaroni', 'Soup Packets',
      'Ready Mixes', 'Dosa Mix', 'Idli Mix',
    ],
  },
  {
    name: 'Bakery Items',
    unitType: 'piece',
    products: ['Bread', 'Brown Bread', 'Pav', 'Buns', 'Rusk', 'Cakes'],
  },
  {
    name: 'Dairy Products',
    unitType: 'piece',
    products: ['Milk', 'Curd', 'Paneer', 'Cheese', 'Butter', 'Buttermilk', 'Yogurt'],
  },
  {
    name: 'Dry Fruits & Nuts',
    unitType: 'kg',
    products: ['Almonds', 'Cashews', 'Pistachios', 'Walnuts', 'Raisins', 'Dates', 'Peanuts', 'Makhana'],
  },
  {
    name: 'Pickles & Sauces',
    unitType: 'piece',
    products: [
      'Mango Pickle', 'Lemon Pickle', 'Mixed Pickle', 'Tomato Ketchup',
      'Chilli Sauce', 'Soy Sauce', 'Vinegar', 'Mayonnaise',
    ],
  },
  {
    name: 'Personal Care',
    unitType: 'piece',
    products: [
      'Soap', 'Shampoo', 'Hair Oil', 'Toothpaste', 'Toothbrush',
      'Face Wash', 'Talcum Powder', 'Deodorant', 'Sanitary Pads',
    ],
  },
  {
    name: 'Cleaning Products',
    unitType: 'piece',
    products: [
      'Detergent Powder', 'Detergent Liquid', 'Dishwash Bar', 'Dishwash Liquid',
      'Floor Cleaner', 'Toilet Cleaner', 'Phenyl', 'Scrubbers',
    ],
  },
  {
    name: 'Household Items',
    unitType: 'piece',
    products: [
      'Matchbox', 'Candles', 'Mosquito Coil', 'Garbage Bags',
      'Aluminium Foil', 'Cling Wrap', 'Tissues',
    ],
  },
  {
    name: 'Baby Care',
    unitType: 'piece',
    products: ['Diapers', 'Baby Wipes', 'Baby Soap', 'Baby Shampoo', 'Baby Food'],
  },
  {
    name: 'Puja Items',
    unitType: 'piece',
    products: ['Agarbatti', 'Camphor', 'Cotton Wicks', 'Kumkum', 'Diyas', 'Puja Oil'],
  },
  {
    name: 'Fresh Produce',
    unitType: 'kg',
    products: [
      'Onions', 'Potatoes', 'Tomatoes', 'Garlic', 'Ginger',
      'Green Chillies', 'Bananas', 'Apples', 'Oranges',
    ],
  },
];

function makeSku(name: string) {
  return name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 45);
}

function hashText(value: string) {
  return Math.abs(value.split('').reduce((hash, char) => ((hash << 5) - hash + char.charCodeAt(0)) | 0, 0));
}

function productImageUrl(productName: string, categoryName: string) {
  const query = `${productName} ${categoryName}`.toLowerCase().replace(/[^a-z0-9]+/g, ',');
  return `https://loremflickr.com/320/240/${encodeURIComponent(query)}?lock=${hashText(productName)}`;
}

function priceFor(productName: string, categoryName: string) {
  const hash = hashText(`${categoryName}-${productName}`);
  const retailPrice = Number((20 + (hash % 280)).toFixed(2));
  const purchasePrice = Number((retailPrice * 0.72).toFixed(2));
  const wholesalePrice = Number((retailPrice * 0.9).toFixed(2));

  return { retailPrice, purchasePrice, wholesalePrice };
}

function stockFor(unitType: UnitType) {
  if (unitType === 'kg') return { currentStock: 100, reorderLevel: 15 };
  if (unitType === 'litre') return { currentStock: 80, reorderLevel: 12 };
  if (unitType === 'g') return { currentStock: 50, reorderLevel: 10 };
  return { currentStock: 60, reorderLevel: 10 };
}

async function main() {
  let productCount = 0;

  for (const categoryData of catalog) {
    const category = await prisma.category.upsert({
      where: { name: categoryData.name },
      update: {},
      create: { name: categoryData.name },
    });

    for (const productName of categoryData.products) {
      const sku = makeSku(productName);
      const unitType = categoryData.unitType || 'piece';
      const prices = priceFor(productName, categoryData.name);
      const stock = stockFor(unitType);

      await prisma.product.upsert({
        where: { sku },
        update: {
          categoryId: category.id,
          productName,
          unitType,
          ...prices,
          ...stock,
          gstPercentage: 5,
          imageUrl: productImageUrl(productName, categoryData.name),
          isActive: true,
        },
        create: {
          categoryId: category.id,
          productName,
          sku,
          barcode: `BAR-${sku.toUpperCase()}`,
          unitType,
          ...prices,
          ...stock,
          gstPercentage: 5,
          imageUrl: productImageUrl(productName, categoryData.name),
          isActive: true,
        },
      });

      productCount += 1;
    }
  }

  console.log(`Kirana catalog seed completed: ${catalog.length} categories, ${productCount} products.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(() => prisma.$disconnect());
