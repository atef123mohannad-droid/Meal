/**
 * Seed script — populates MongoDB with sample data
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const MenuItem = require('./models/MenuItem');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/meal_restaurant';

const categories = [
  { name: 'Food', slug: 'food', icon: '🍽️', description: 'Delicious main dishes and starters', order: 1 },
  { name: 'Drinks', slug: 'drinks', icon: '🥤', description: 'Refreshing beverages', order: 2 },
  { name: 'Sweets', slug: 'sweets', icon: '🍰', description: 'Delightful desserts and pastries', order: 3 },
];

// Image filename map (served by backend at /menu-images/*)
const IMG = {
  lambChops:      'grilled_lamb_chops_1776278536821.png',
  salmon:         'seared_salmon_fillet_1776278555690.png',
  risotto:        'truffle_mushroom_risotto_1776278569668.png',
  calamari:       'crispy_calamari_1776278584373.png',
  shawarma:       'chicken_shawarma_wrap_1776278626465.png',
  mangoLemonade:  'mango_passion_lemonade_1776278640961.png',
  roseLatte:      'iced_rose_latte_1776278655231.png',
  hibiscus:       'hibiscus_mint_cooler_1776278671231.png',
  turkishCoffee:  'turkish_coffee_1776278688965.png',
  smoothie:       'berry_smoothie_1776278739806.png',
  lavaCake:       'chocolate_lava_cake_1776278756971.png',
  kunafa:         'kunafa_royale_1776278772689.png',
  cremeBrulee:    'creme_brulee_1776278787323.png',
  baklava:        'baklava_platter_1776278801768.png',
  cheesecake:     'mango_cheesecake_1776278860744.png',
};

const img = (filename) => `/menu-images/${filename}`;

const menuItemsData = (catMap) => [
  // ── Food ──────────────────────────────────────────────────────────
  {
    name: 'Grilled Lamb Chops',
    description: 'Tender lamb chops marinated in rosemary, garlic, and olive oil, grilled to perfection. Served with roasted vegetables.',
    price: 28.99,
    category: catMap['food'],
    image: img(IMG.lambChops),
    isAvailable: true,
    isFeatured: true,
    tags: ['grilled', 'meat', 'popular'],
    preparationTime: 25,
    calories: 520,
  },
  {
    name: 'Seared Salmon Fillet',
    description: 'Atlantic salmon seared in a lemon-herb butter sauce, served with asparagus and mashed potatoes.',
    price: 24.99,
    category: catMap['food'],
    image: img(IMG.salmon),
    isAvailable: true,
    isFeatured: true,
    tags: ['seafood', 'healthy'],
    preparationTime: 20,
    calories: 420,
  },
  {
    name: 'Truffle Mushroom Risotto',
    description: 'Creamy arborio rice with wild mushrooms, parmesan, and a drizzle of black truffle oil.',
    price: 19.99,
    category: catMap['food'],
    image: img(IMG.risotto),
    isAvailable: true,
    isFeatured: false,
    tags: ['vegetarian', 'italian'],
    preparationTime: 30,
    calories: 480,
  },
  {
    name: 'Crispy Calamari',
    description: 'Lightly breaded calamari rings fried golden, served with marinara sauce and lemon wedges.',
    price: 14.99,
    category: catMap['food'],
    image: img(IMG.calamari),
    isAvailable: true,
    isFeatured: false,
    tags: ['starter', 'seafood', 'fried'],
    preparationTime: 12,
    calories: 310,
  },
  {
    name: 'Chicken Shawarma Wrap',
    description: 'Slow-roasted spiced chicken wrapped in warm flatbread with garlic sauce, pickles, and fresh vegetables.',
    price: 13.99,
    category: catMap['food'],
    image: img(IMG.shawarma),
    isAvailable: true,
    isFeatured: true,
    tags: ['wrap', 'chicken', 'middle-eastern'],
    preparationTime: 15,
    calories: 550,
  },

  // ── Drinks ────────────────────────────────────────────────────────
  {
    name: 'Mango Passion Lemonade',
    description: 'Fresh-squeezed lemonade blended with ripe mango and passion fruit, garnished with mint.',
    price: 6.99,
    category: catMap['drinks'],
    image: img(IMG.mangoLemonade),
    isAvailable: true,
    isFeatured: true,
    tags: ['cold', 'tropical', 'fresh'],
    preparationTime: 5,
    calories: 150,
  },
  {
    name: 'Iced Rose Latte',
    description: 'Espresso over ice with rose syrup and silky oat milk — a floral twist on your classic latte.',
    price: 7.49,
    category: catMap['drinks'],
    image: img(IMG.roseLatte),
    isAvailable: true,
    isFeatured: true,
    tags: ['coffee', 'cold', 'floral'],
    preparationTime: 5,
    calories: 120,
  },
  {
    name: 'Hibiscus Mint Cooler',
    description: 'Herbal hibiscus tea served over crushed ice with fresh mint, honey, and a squeeze of lime.',
    price: 5.99,
    category: catMap['drinks'],
    image: img(IMG.hibiscus),
    isAvailable: true,
    isFeatured: false,
    tags: ['herbal', 'cold', 'refreshing'],
    preparationTime: 5,
    calories: 80,
  },
  {
    name: 'Classic Turkish Coffee',
    description: 'Rich, finely ground Arabic coffee brewed in a traditional copper cezve, served with lokum.',
    price: 4.99,
    category: catMap['drinks'],
    image: img(IMG.turkishCoffee),
    isAvailable: true,
    isFeatured: false,
    tags: ['hot', 'coffee', 'traditional'],
    preparationTime: 8,
    calories: 20,
  },
  {
    name: 'Berry Berry Smoothie',
    description: 'A blend of strawberries, blueberries, raspberries, banana, and yogurt. Topped with granola.',
    price: 8.49,
    category: catMap['drinks'],
    image: img(IMG.smoothie),
    isAvailable: true,
    isFeatured: false,
    tags: ['smoothie', 'healthy', 'fruity'],
    preparationTime: 7,
    calories: 280,
  },

  // ── Sweets ────────────────────────────────────────────────────────
  {
    name: 'Chocolate Lava Cake',
    description: 'Warm Belgian chocolate cake with a molten center, served with vanilla bean ice cream and raspberry coulis.',
    price: 10.99,
    category: catMap['sweets'],
    image: img(IMG.lavaCake),
    isAvailable: true,
    isFeatured: true,
    tags: ['chocolate', 'warm', 'popular'],
    preparationTime: 18,
    calories: 620,
  },
  {
    name: 'Kunafa Royale',
    description: 'Traditional Middle Eastern kunafa with crispy shredded phyllo, sweet cheese, and rose water syrup.',
    price: 9.99,
    category: catMap['sweets'],
    image: img(IMG.kunafa),
    isAvailable: true,
    isFeatured: true,
    tags: ['traditional', 'middle-eastern', 'warm'],
    preparationTime: 15,
    calories: 510,
  },
  {
    name: 'Crème Brûlée',
    description: 'Classic French vanilla custard with a perfectly caramelized sugar crust. Served chilled.',
    price: 8.99,
    category: catMap['sweets'],
    image: img(IMG.cremeBrulee),
    isAvailable: true,
    isFeatured: false,
    tags: ['french', 'classic', 'vanilla'],
    preparationTime: 5,
    calories: 380,
  },
  {
    name: 'Baklava Platter',
    description: 'Assorted pistachio and walnut baklava layers soaked in honey syrup — 6 pieces per serving.',
    price: 7.99,
    category: catMap['sweets'],
    image: img(IMG.baklava),
    isAvailable: true,
    isFeatured: false,
    tags: ['traditional', 'nuts', 'honey'],
    preparationTime: 5,
    calories: 420,
  },
  {
    name: 'Mango Cheesecake',
    description: 'No-bake New York style cheesecake topped with fresh mango compote and whipped cream.',
    price: 9.49,
    category: catMap['sweets'],
    image: img(IMG.cheesecake),
    isAvailable: true,
    isFeatured: false,
    tags: ['cheesecake', 'mango', 'cold'],
    preparationTime: 5,
    calories: 450,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const shouldReset =
      process.env.RESET_DB === '1' ||
      process.env.RESET_DB === 'true' ||
      process.env.RESET_DB === 'yes';

    if (shouldReset) {
      await Promise.all([User.deleteMany({}), Category.deleteMany({}), MenuItem.deleteMany({})]);
      console.log('🗑️  Cleared existing data (RESET_DB enabled)');
    }

    // Ensure admin user exists (idempotent)
    const adminEmail = 'admin@meal.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'admin123',
        role: 'superadmin',
      });
      console.log(`👤 Admin created: ${admin.email} / admin123`);
    } else {
      console.log(`👤 Admin already exists: ${admin.email}`);
    }

    // Create categories + menu items only if missing
    const existingCatsCount = await Category.countDocuments();
    if (existingCatsCount === 0 || shouldReset) {
      const createdCats = await Category.insertMany(categories);
      const catMap = createdCats.reduce((acc, cat) => {
        acc[cat.slug] = cat._id;
        return acc;
      }, {});
      console.log(`📁 ${createdCats.length} categories created`);

      const items = await MenuItem.insertMany(menuItemsData(catMap));
      console.log(`🍽️  ${items.length} menu items created`);
    } else {
      console.log(`📁 Categories already exist (${existingCatsCount}) — skipping category/menu seeding`);
    }

    // Ensure images are set for known items (migrates older seeded docs)
    const imageByName = {
      'Grilled Lamb Chops': img(IMG.lambChops),
      'Seared Salmon Fillet': img(IMG.salmon),
      'Truffle Mushroom Risotto': img(IMG.risotto),
      'Crispy Calamari': img(IMG.calamari),
      'Chicken Shawarma Wrap': img(IMG.shawarma),
      'Mango Passion Lemonade': img(IMG.mangoLemonade),
      'Iced Rose Latte': img(IMG.roseLatte),
      'Hibiscus Mint Cooler': img(IMG.hibiscus),
      'Classic Turkish Coffee': img(IMG.turkishCoffee),
      'Berry Berry Smoothie': img(IMG.smoothie),
      'Chocolate Lava Cake': img(IMG.lavaCake),
      'Kunafa Royale': img(IMG.kunafa),
      'Crème Brûlée': img(IMG.cremeBrulee),
      'Baklava Platter': img(IMG.baklava),
      'Mango Cheesecake': img(IMG.cheesecake),
    };

    const names = Object.keys(imageByName);
    const existing = await MenuItem.find({ name: { $in: names } }).select('name image');
    const missingOrEmpty = existing.filter((it) => !it.image || String(it.image).trim() === '');
    if (missingOrEmpty.length > 0) {
      await Promise.all(
        missingOrEmpty.map((it) =>
          MenuItem.updateOne({ _id: it._id }, { $set: { image: imageByName[it.name] } })
        )
      );
      console.log(`🖼️  Updated images for ${missingOrEmpty.length} existing items`);
    }

    console.log('\n🎉 Seed completed successfully!');
    console.log('─'.repeat(40));
    console.log('Admin Login → email: admin@meal.com | password: admin123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
