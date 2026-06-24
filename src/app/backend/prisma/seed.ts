import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function makeSku(name: string) {
  return name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 45);
}

async function main() {
  const passwordHash = await bcrypt.hash('Admin@123', 10);

  await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      fullName: 'System Admin',
      email: 'admin@store.com',
      phone: '9999999999',
      passwordHash,
      role: 'admin',
    },
  });

  const cashierPasswordHash = await bcrypt.hash('Cashier@123', 10);

  await prisma.user.upsert({
    where: { phone: '8888888888' },
    update: {
      fullName: 'Billing Cashier',
      role: 'cashier',
      isActive: true,
      passwordHash: cashierPasswordHash,
    },
    create: {
      fullName: 'Billing Cashier',
      email: 'cashier@store.com',
      phone: '8888888888',
      passwordHash: cashierPasswordHash,
      role: 'cashier',
      isActive: true,
    },
  });

  const catalog = [
    {
      name: 'Rice & Grains',
      products: [
        'Basmati Rice', 'Sona Masoori Rice', 'Kolam Rice', 'Idli Rice', 'Brown Rice', 'Broken Rice',
        'Poha (Flattened Rice)', 'Puffed Rice (Murmura)', 'Wheat', 'Wheat Flour (Atta)', 'Maida',
        'Suji / Rava', 'Besan (Gram Flour)', 'Corn Flour', 'Jowar', 'Bajra', 'Ragi', 'Barley',
        'Oats', 'Vermicelli', 'Pasta', 'Noodles', 'Macaroni',
      ],
    },
    {
      name: 'Pulses & Lentils',
      products: [
        'Toor Dal', 'Moong Dal', 'Urad Dal', 'Chana Dal', 'Masoor Dal', 'Rajma', 'Kabuli Chana',
        'Black Chana', 'Green Gram', 'Horse Gram', 'White Peas', 'Dry Peas', 'Soya Chunks', 'Soya Granules',
      ],
    },
    {
      name: 'Oil & Ghee',
      products: [
        'Sunflower Oil', 'Groundnut Oil', 'Mustard Oil', 'Rice Bran Oil', 'Coconut Oil', 'Olive Oil',
        'Palm Oil', 'Sesame Oil', 'Vanaspati', 'Desi Ghee', 'Butter',
      ],
    },
    {
      name: 'Sugar & Sweeteners',
      products: [
        'Sugar', 'Brown Sugar', 'Jaggery', 'Powdered Sugar', 'Honey', 'Sugar Cubes', 'Artificial Sweeteners',
      ],
    },
    {
      name: 'Spices',
      products: [
        'Turmeric Powder', 'Red Chilli Powder', 'Coriander Powder', 'Cumin Seeds', 'Mustard Seeds',
        'Black Pepper', 'Garam Masala', 'Cardamom', 'Cloves', 'Cinnamon', 'Bay Leaf', 'Fennel Seeds',
        'Fenugreek Seeds', 'Ajwain', 'Hing', 'Dry Mango Powder', 'Kasuri Methi', 'Rock Salt', 'Table Salt',
        'Star Anise', 'Nutmeg', 'Mace', 'Black Cardamom', 'Poppy Seeds', 'Sesame Seeds', 'Tamarind',
      ],
    },
    {
      name: 'Dry Fruits & Nuts',
      products: [
        'Almonds', 'Cashews', 'Pistachios', 'Walnuts', 'Raisins', 'Dates', 'Figs', 'Peanuts', 'Fox Nuts (Makhana)',
      ],
    },
    {
      name: 'Beverages',
      products: [
        'Tea Powder', 'Green Tea', 'Coffee Powder', 'Instant Coffee', 'Malt Drinks', 'Soft Drinks',
        'Fruit Juices', 'Energy Drinks', 'Glucose Powder', 'Coconut Water', 'Syrups',
      ],
    },
    {
      name: 'Biscuits & Snacks',
      products: [
        'Marie Biscuits', 'Cream Biscuits', 'Glucose Biscuits', 'Cookies', 'Chips', 'Namkeen', 'Mixture',
        'Murukku', 'Banana Chips', 'Popcorn', 'Khakhra', 'Instant Noodles', 'Cup Noodles',
      ],
    },
    {
      name: 'Bakery',
      products: [
        'Bread', 'Brown Bread', 'Buns', 'Pav', 'Cakes', 'Rusk', 'Muffins', 'Pizza Base',
      ],
    },
    {
      name: 'Dairy',
      products: [
        'Milk', 'Curd', 'Paneer', 'Cheese', 'Cream', 'Buttermilk', 'Flavoured Milk', 'Yogurt',
      ],
    },
    {
      name: 'Pickles & Sauces',
      products: [
        'Mango Pickle', 'Lemon Pickle', 'Mixed Pickle', 'Tomato Ketchup', 'Chilli Sauce',
        'Soy Sauce', 'Vinegar', 'Mayonnaise', 'Pasta Sauce',
      ],
    },
    {
      name: 'Ready-to-Eat',
      products: [
        'Instant Upma Mix', 'Instant Poha', 'Ready Curry Mix', 'Soup Packets', 'Frozen Paratha',
        'Frozen Snacks', 'Instant Dosa Mix', 'Cake Mix',
      ],
    },
    {
      name: 'Baby Products',
      products: [
        'Baby Food', 'Baby Diapers', 'Baby Wipes', 'Baby Soap', 'Baby Oil', 'Baby Shampoo', 'Feeding Bottles',
      ],
    },
    {
      name: 'Personal Care',
      products: [
        'Shampoo', 'Hair Oil', 'Conditioner', 'Hair Gel', 'Hair Dye', 'Soap', 'Face Wash', 'Creams',
        'Talcum Powder', 'Lotion', 'Sunscreen', 'Toothpaste', 'Toothbrush', 'Mouthwash', 'Dental Floss',
        'Sanitary Pads', 'Tampons', 'Tissues', 'Wet Wipes', 'Deodorants', 'Perfumes',
      ],
    },
    {
      name: 'Cleaning & Household',
      products: [
        'Detergent Powder', 'Liquid Detergent', 'Fabric Conditioner', 'Bleach', 'Floor Cleaner',
        'Dishwash Bar', 'Dishwash Liquid', 'Toilet Cleaner', 'Glass Cleaner', 'Phenyl',
        'Cleaning Brushes', 'Scrub Pads', 'Garbage Bags', 'Aluminium Foil', 'Cling Wrap',
        'Matchbox', 'Candles', 'Mosquito Coil', 'Air Freshener',
      ],
    },
    {
      name: 'Stationery & Miscellaneous',
      products: [
        'Pens', 'Pencils', 'Notebooks', 'Erasers', 'Glue', 'Batteries', 'Chargers', 'Umbrellas', 'Sewing Kit',
      ],
    },
    {
      name: 'Frozen Foods',
      products: [
        'Frozen Vegetables', 'Frozen Peas', 'Ice Cream', 'Frozen French Fries', 'Frozen Nuggets', 'Frozen Pizza',
      ],
    },
    {
      name: 'Fresh Produce',
      products: [
        'Onion', 'Potato', 'Tomato', 'Garlic', 'Ginger', 'Green Chilli', 'Carrot', 'Beans',
        'Banana', 'Apple', 'Orange', 'Mango', 'Grapes', 'Pomegranate',
      ],
    },
    {
      name: 'Puja & Religious Items',
      products: [
        'Agarbatti', 'Camphor', 'Cotton Wicks', 'Kumkum', 'Turmeric', 'Puja Oil', 'Diyas',
      ],
    },
    {
      name: 'Seasonal Items',
      products: [
        'Rakhi', 'Holi Colors', 'Diwali Lights', 'Crackers', 'Christmas Decorations', 'School Supplies',
      ],
    },
    {
      name: 'Premium Products',
      products: [
        'Organic Foods', 'Imported Chocolates', 'Gluten-Free Products', 'Vegan Products', 'Protein Bars',
        'Premium Coffee', 'Gourmet Sauces',
      ],
    },
  ];

  for (const categoryData of catalog) {
    const category = await prisma.category.upsert({
      where: { name: categoryData.name },
      update: {},
      create: { name: categoryData.name },
    });

    const getUnitType = (name: string) => {
      if (categoryData.name === 'Rice & Grains' || categoryData.name === 'Pulses & Lentils' || categoryData.name === 'Sugar & Sweeteners' || categoryData.name === 'Dry Fruits & Nuts' || categoryData.name === 'Fresh Produce') return 'kg';
      if (categoryData.name === 'Oil & Ghee' || categoryData.name === 'Beverages' || categoryData.name === 'Dairy') return 'litre';
      if (categoryData.name === 'Spices') return name.includes('Powder') || name.includes('Salt') ? 'g' : 'piece';
      if (categoryData.name === 'Pickles & Sauces' || categoryData.name === 'Ready-to-Eat' || categoryData.name === 'Frozen Foods') return 'piece';
      if (categoryData.name === 'Bakery') return 'piece';
      if (categoryData.name === 'Baby Products' || categoryData.name === 'Personal Care' || categoryData.name === 'Cleaning & Household' || categoryData.name === 'Stationery & Miscellaneous' || categoryData.name === 'Puja & Religious Items' || categoryData.name === 'Seasonal Items' || categoryData.name === 'Premium Products') return 'piece';
      return 'piece';
    };

    for (const productName of categoryData.products) {
      const sku = makeSku(productName);
      const retailPrice = Number((Math.random() * 180 + 50).toFixed(2));
      const purchasePrice = Number((retailPrice * 0.72).toFixed(2));
      await prisma.product.upsert({
        where: { sku },
        update: {},
        create: {
          categoryId: category.id,
          productName,
          sku,
          barcode: `BAR-${sku.toUpperCase()}`,
          unitType: getUnitType(productName) as any,
          purchasePrice,
          retailPrice,
          wholesalePrice: Number((retailPrice * 0.9).toFixed(2)),
          gstPercentage: 5,
          currentStock: 100,
          reorderLevel: 10,
          isActive: true,
        },
      });
    }
  }

  console.log('Seed completed. Admin: phone=9999999999, password=Admin@123. Cashier: phone=8888888888, password=Cashier@123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
