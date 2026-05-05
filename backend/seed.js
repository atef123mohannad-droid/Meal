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

// Public sample photos (local /menu-images/*.png files are not bundled in the repo)
const SAMPLE_MENU_IMAGES = {
  'Grilled Lamb Chops':
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
  'Seared Salmon Fillet':
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80',
  'Truffle Mushroom Risotto':
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80',
  'Crispy Calamari':
    'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?auto=format&fit=crop&w=900&q=80',
  'Chicken Shawarma Wrap':
    'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=80',
  'Mango Passion Lemonade':
    'https://images.unsplash.com/photo-1502741224143-90386d7f8c82?auto=format&fit=crop&w=900&q=80',
  'Iced Rose Latte':
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
  'Hibiscus Mint Cooler':
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80',
  'Classic Turkish Coffee':
    'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?auto=format&fit=crop&w=900&q=80',
  'Berry Berry Smoothie':
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
  'Chocolate Lava Cake':
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80',
  'Kunafa Royale':
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
  'Crème Brûlée':
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80',
  'Baklava Platter':
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  'Mango Cheesecake':
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80',
};

const menuItemsData = (catMap) => [
  // ── Food ──────────────────────────────────────────────────────────
  {
    name: 'Grilled Lamb Chops',
    description: 'Tender lamb chops marinated in rosemary, garlic, and olive oil, grilled to perfection. Served with roasted vegetables.',
    price: 28.99,
    category: catMap['food'],
    image: SAMPLE_MENU_IMAGES['Grilled Lamb Chops'],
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
    image: SAMPLE_MENU_IMAGES['Seared Salmon Fillet'],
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
    image: SAMPLE_MENU_IMAGES['Truffle Mushroom Risotto'],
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
    image: SAMPLE_MENU_IMAGES['Crispy Calamari'],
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
    image: SAMPLE_MENU_IMAGES['Chicken Shawarma Wrap'],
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
    image: SAMPLE_MENU_IMAGES['Mango Passion Lemonade'],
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
    image: SAMPLE_MENU_IMAGES['Iced Rose Latte'],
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
    image: SAMPLE_MENU_IMAGES['Hibiscus Mint Cooler'],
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
    image: SAMPLE_MENU_IMAGES['Classic Turkish Coffee'],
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
    image: SAMPLE_MENU_IMAGES['Berry Berry Smoothie'],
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
    image: SAMPLE_MENU_IMAGES['Chocolate Lava Cake'],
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
    image: SAMPLE_MENU_IMAGES['Kunafa Royale'],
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
    image: SAMPLE_MENU_IMAGES['Crème Brûlée'],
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
    image: SAMPLE_MENU_IMAGES['Baklava Platter'],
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
    image: SAMPLE_MENU_IMAGES['Mango Cheesecake'],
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

    // Ensure images are set for known items (migrates older seeded docs / broken local paths)
    const names = Object.keys(SAMPLE_MENU_IMAGES);
    const existing = await MenuItem.find({ name: { $in: names } }).select('name image');
    const needsImage = existing.filter(
      (it) =>
        !it.image ||
        String(it.image).trim() === '' ||
        String(it.image).startsWith('/menu-images/')
    );
    if (needsImage.length > 0) {
      await Promise.all(
        needsImage.map((it) =>
          MenuItem.updateOne({ _id: it._id }, { $set: { image: SAMPLE_MENU_IMAGES[it.name] } })
        )
      );
      console.log(`🖼️  Updated images for ${needsImage.length} existing items`);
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
