const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Route imports
const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const categoryRoutes = require('./routes/category');
const contactRoutes = require('./routes/contact');

const app = express();

// ─── Middleware ────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images (manually uploaded via admin)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve AI-generated menu images directly from artifacts directory
const IMAGES_DIR = path.join(
  process.env.HOME || '/Users/mohannad312',
  '.gemini/antigravity/brain/c4775513-c8bc-426d-8acf-003269957a4d'
);
app.use('/menu-images', express.static(IMAGES_DIR));

// ─── Routes ───────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/contact', contactRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Meal Restaurant API running' });
});

// ─── Global Error Handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ─── Database & Server Start ──────────────────────────────────────
const PORT = process.env.PORT || 5001;

async function startServer() {
  let mongoUri = process.env.MONGO_URI;

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    console.warn('⚠️  Could not connect to MongoDB at:', mongoUri);
    console.log('🔄 Starting in-memory MongoDB (development mode)...');

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const net = require('net');
      const os = require('os');
      const fsp = require('fs/promises');
      const p = require('path');
      const getFreePort = () =>
        new Promise((resolve, reject) => {
          const server = net.createServer();
          server.unref();
          server.on('error', reject);
          server.listen(0, () => {
            const { port } = server.address();
            server.close(() => resolve(port));
          });
        });

      const memPort = await getFreePort();
      const dbPath = await fsp.mkdtemp(p.join(os.tmpdir(), 'meal-mongo-'));
      const mongod = await MongoMemoryServer.create({
        instance: { port: memPort, dbPath },
      });
      mongoUri = mongod.getUri();

      await mongoose.connect(mongoUri);
      console.log('✅ In-memory MongoDB started:', mongoUri);

      await autoSeed();
    } catch (memErr) {
      console.error('❌ Failed to start in-memory MongoDB:', memErr.message);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
    console.log(`🖼️  Menu images served at http://localhost:${PORT}/menu-images/`);
  });
}

// ─── Image filename map ────────────────────────────────────────────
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

// Build URL prefix for menu images
const img = (filename) => `/menu-images/${filename}`;

// ─── Auto-seed ────────────────────────────────────────────────────
async function autoSeed() {
  const User = require('./models/User');
  const Category = require('./models/Category');
  const MenuItem = require('./models/MenuItem');

  const existingAdmin = await User.findOne({ email: 'admin@meal.com' });
  if (existingAdmin) return;

  console.log('🌱 Auto-seeding database with images...');

  await User.create({
    name: 'Admin',
    email: 'admin@meal.com',
    password: 'admin123',
    role: 'superadmin',
  });

  const categoriesData = [
    { name: 'Food',   slug: 'food',   icon: '🍽️', description: 'Delicious main dishes',   order: 1 },
    { name: 'Drinks', slug: 'drinks', icon: '🥤', description: 'Refreshing beverages',     order: 2 },
    { name: 'Sweets', slug: 'sweets', icon: '🍰', description: 'Delightful desserts',       order: 3 },
  ];

  const cats = await Category.insertMany(categoriesData);
  const catMap = cats.reduce((acc, c) => ({ ...acc, [c.slug]: c._id }), {});

  await MenuItem.insertMany([
    // ── Food ────────────────────────────────────────────────────
    {
      name: 'Grilled Lamb Chops',
      description: 'Tender lamb chops marinated in rosemary and garlic, served with roasted vegetables.',
      price: 28.99, category: catMap.food, isAvailable: true, isFeatured: true,
      image: img(IMG.lambChops), tags: ['grilled', 'meat'], preparationTime: 25, calories: 520,
    },
    {
      name: 'Seared Salmon Fillet',
      description: 'Atlantic salmon in lemon-herb butter, served with asparagus and mashed potatoes.',
      price: 24.99, category: catMap.food, isAvailable: true, isFeatured: true,
      image: img(IMG.salmon), tags: ['seafood', 'healthy'], preparationTime: 20, calories: 420,
    },
    {
      name: 'Truffle Mushroom Risotto',
      description: 'Creamy arborio rice with wild mushrooms and black truffle oil.',
      price: 19.99, category: catMap.food, isAvailable: true, isFeatured: false,
      image: img(IMG.risotto), tags: ['vegetarian', 'italian'], preparationTime: 30, calories: 480,
    },
    {
      name: 'Crispy Calamari',
      description: 'Lightly breaded calamari rings fried golden, served with marinara sauce.',
      price: 14.99, category: catMap.food, isAvailable: true, isFeatured: false,
      image: img(IMG.calamari), tags: ['starter', 'seafood'], preparationTime: 12, calories: 310,
    },
    {
      name: 'Chicken Shawarma Wrap',
      description: 'Slow-roasted spiced chicken in flatbread with garlic sauce and pickles.',
      price: 13.99, category: catMap.food, isAvailable: true, isFeatured: true,
      image: img(IMG.shawarma), tags: ['wrap', 'chicken'], preparationTime: 15, calories: 550,
    },
    // ── Drinks ──────────────────────────────────────────────────
    {
      name: 'Mango Passion Lemonade',
      description: 'Fresh lemonade blended with ripe mango and passion fruit, garnished with mint.',
      price: 6.99, category: catMap.drinks, isAvailable: true, isFeatured: true,
      image: img(IMG.mangoLemonade), tags: ['cold', 'tropical'], preparationTime: 5, calories: 150,
    },
    {
      name: 'Iced Rose Latte',
      description: 'Espresso over ice with rose syrup and oat milk.',
      price: 7.49, category: catMap.drinks, isAvailable: true, isFeatured: true,
      image: img(IMG.roseLatte), tags: ['coffee', 'cold'], preparationTime: 5, calories: 120,
    },
    {
      name: 'Hibiscus Mint Cooler',
      description: 'Hibiscus tea served over crushed ice with fresh mint and honey.',
      price: 5.99, category: catMap.drinks, isAvailable: true, isFeatured: false,
      image: img(IMG.hibiscus), tags: ['herbal', 'cold'], preparationTime: 5, calories: 80,
    },
    {
      name: 'Classic Turkish Coffee',
      description: 'Rich Arabic coffee brewed in a traditional copper cezve, served with lokum.',
      price: 4.99, category: catMap.drinks, isAvailable: true, isFeatured: false,
      image: img(IMG.turkishCoffee), tags: ['hot', 'coffee'], preparationTime: 8, calories: 20,
    },
    {
      name: 'Berry Berry Smoothie',
      description: 'Blend of strawberries, blueberries, banana, and yogurt topped with granola.',
      price: 8.49, category: catMap.drinks, isAvailable: true, isFeatured: false,
      image: img(IMG.smoothie), tags: ['smoothie', 'healthy'], preparationTime: 7, calories: 280,
    },
    // ── Sweets ──────────────────────────────────────────────────
    {
      name: 'Chocolate Lava Cake',
      description: 'Warm Belgian chocolate cake with molten center, served with vanilla ice cream.',
      price: 10.99, category: catMap.sweets, isAvailable: true, isFeatured: true,
      image: img(IMG.lavaCake), tags: ['chocolate', 'warm'], preparationTime: 18, calories: 620,
    },
    {
      name: 'Kunafa Royale',
      description: 'Traditional kunafa with crispy phyllo, sweet cheese, and rose water syrup.',
      price: 9.99, category: catMap.sweets, isAvailable: true, isFeatured: true,
      image: img(IMG.kunafa), tags: ['traditional', 'warm'], preparationTime: 15, calories: 510,
    },
    {
      name: 'Crème Brûlée',
      description: 'Classic French vanilla custard with a caramelized sugar crust.',
      price: 8.99, category: catMap.sweets, isAvailable: true, isFeatured: false,
      image: img(IMG.cremeBrulee), tags: ['french', 'vanilla'], preparationTime: 5, calories: 380,
    },
    {
      name: 'Baklava Platter',
      description: 'Pistachio and walnut baklava soaked in honey syrup — 6 pieces.',
      price: 7.99, category: catMap.sweets, isAvailable: true, isFeatured: false,
      image: img(IMG.baklava), tags: ['traditional', 'nuts'], preparationTime: 5, calories: 420,
    },
    {
      name: 'Mango Cheesecake',
      description: 'No-bake cheesecake topped with fresh mango compote and whipped cream.',
      price: 9.49, category: catMap.sweets, isAvailable: true, isFeatured: false,
      image: img(IMG.cheesecake), tags: ['cheesecake', 'mango'], preparationTime: 5, calories: 450,
    },
  ]);

  console.log('✅ Auto-seeded: admin + 3 categories + 15 menu items WITH images');
  console.log('   Admin: admin@meal.com / admin123');
}

startServer();
