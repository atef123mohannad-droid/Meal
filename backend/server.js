const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env'), override: true });

// Route imports
const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const categoryRoutes = require('./routes/category');
const contactRoutes = require('./routes/contact');

const app = express();

const corsOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean)
    : []),
];

app.use(cors({
  origin: corsOrigins.length ? corsOrigins : true,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const UPLOADS_DIR = path.join(__dirname, 'uploads');
const IMAGES_DIR = process.env.MENU_IMAGES_DIR
  ? path.resolve(process.env.MENU_IMAGES_DIR)
  : path.join(__dirname, 'menu-images');
for (const dir of [UPLOADS_DIR, IMAGES_DIR]) {
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (_) {
    /* ignore */
  }
}

// Serve uploaded images (manually uploaded via admin)
app.use('/uploads', express.static(UPLOADS_DIR));

// Optional bundled / local menu images (seed URLs use /menu-images/*)
app.use('/menu-images', express.static(IMAGES_DIR));

// ─── Routes ───────────────────────────────────────────────────────
// Root (avoids Express default "Cannot GET /" on deployed API hosts)
app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Tasty API</title></head><body>
<p>This URL is the <strong>API server</strong>, not the restaurant website.</p>
<p>Check it: <a href="/api/health">/api/health</a></p>
<p>Open your <strong>frontend</strong> (Vercel / Render static site) for the menu and contact form.</p>
</body></html>`);
});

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

const MONGO_OPTS = {
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
};

async function connectMongo(uri) {
  const hardCapMs = 12_000;
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`MongoDB still unreachable after ${hardCapMs}ms`)),
      hardCapMs
    );
  });
  try {
    await Promise.race([mongoose.connect(uri, MONGO_OPTS), timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is missing — add it to backend/.env');
    process.exit(1);
  }

  console.log('Starting Meal Restaurant API…');
  let mongoUri = process.env.MONGO_URI;

  try {
    if (!mongoUri) {
      throw new Error('MONGO_URI is not set');
    }
    console.log('Connecting to MongoDB…');
    await connectMongo(mongoUri);
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    await mongoose.disconnect().catch(() => {});
    console.warn('⚠️  Could not use MongoDB:', err.message || err);
    console.log('🔄 Starting in-memory MongoDB (development mode)...');
    console.log('   (First run may take a minute while mongodb-memory-server downloads a binary.)');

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

      const MAX_MEMDB_START_ATTEMPTS = 5;
      let mongod = null;

      for (let attempt = 1; attempt <= MAX_MEMDB_START_ATTEMPTS; attempt += 1) {
        try {
          const memPort = await getFreePort();
          const dbPath = await fsp.mkdtemp(p.join(os.tmpdir(), 'meal-mongo-'));
          mongod = await MongoMemoryServer.create({
            instance: {
              port: memPort,
              dbPath,
              // Some environments disallow creating unix sockets under /tmp.
              args: ['--nounixsocket'],
            },
          });
          break;
        } catch (attemptErr) {
          if (attempt === MAX_MEMDB_START_ATTEMPTS) throw attemptErr;
          console.warn(
            `⚠️  In-memory MongoDB failed to start (attempt ${attempt}/${MAX_MEMDB_START_ATTEMPTS}). Retrying...`
          );
        }
      }

      mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri, MONGO_OPTS);
      console.log('✅ In-memory MongoDB started:', mongoUri);
    } catch (memErr) {
      console.error('❌ Failed to start in-memory MongoDB:', memErr.message);
      process.exit(1);
    }
  }

  await autoSeed();
  await upgradeLegacyMenuImages();

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
    console.log(`🖼️  Menu images served at http://localhost:${PORT}/menu-images/`);
  });
}

// Sample menu photos (remote URLs — repo `menu-images/` was never populated, so local paths 404’d).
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

/** Fix DB rows seeded with `/menu-images/...` filenames that aren’t bundled in git. */
async function upgradeLegacyMenuImages() {
  const MenuItem = require('./models/MenuItem');
  const legacy = await MenuItem.exists({ image: { $regex: '^/menu-images/' } });
  if (!legacy) return;
  for (const [name, url] of Object.entries(SAMPLE_MENU_IMAGES)) {
    await MenuItem.updateMany({ name }, { $set: { image: url } });
  }
}

// ─── Auto-seed ────────────────────────────────────────────────────
async function autoSeed() {
  const User = require('./models/User');
  const Category = require('./models/Category');
  const MenuItem = require('./models/MenuItem');

  const adminExists = await User.exists({ email: 'admin@meal.com' });
  if (!adminExists) {
    console.log('🌱 Creating default admin…');
    await User.create({
      name: 'Admin',
      email: 'admin@meal.com',
      password: 'admin123',
      role: 'superadmin',
    });
    console.log('   Admin: admin@meal.com / admin123');
  }

  if ((await MenuItem.countDocuments()) > 0) {
    return;
  }

  console.log('🌱 Auto-seeding sample menu (no items in database yet)…');

  const categoriesData = [
    { name: 'Food',   slug: 'food',   icon: '🍽️', description: 'Delicious main dishes',   order: 1 },
    { name: 'Drinks', slug: 'drinks', icon: '🥤', description: 'Refreshing beverages',     order: 2 },
    { name: 'Sweets', slug: 'sweets', icon: '🍰', description: 'Delightful desserts',       order: 3 },
  ];

  for (const doc of categoriesData) {
    await Category.updateOne({ slug: doc.slug }, { $setOnInsert: doc }, { upsert: true });
  }

  const cats = await Category.find({ slug: { $in: ['food', 'drinks', 'sweets'] } });
  const catMap = cats.reduce((acc, c) => ({ ...acc, [c.slug]: c._id }), {});

  if (!catMap.food || !catMap.drinks || !catMap.sweets) {
    console.error('❌ Auto-seed: could not resolve default categories');
    return;
  }

  await MenuItem.insertMany([
    // ── Food ────────────────────────────────────────────────────
    {
      name: 'Grilled Lamb Chops',
      description: 'Tender lamb chops marinated in rosemary and garlic, served with roasted vegetables.',
      price: 28.99, category: catMap.food, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Grilled Lamb Chops'], tags: ['grilled', 'meat'], preparationTime: 25, calories: 520,
    },
    {
      name: 'Seared Salmon Fillet',
      description: 'Atlantic salmon in lemon-herb butter, served with asparagus and mashed potatoes.',
      price: 24.99, category: catMap.food, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Seared Salmon Fillet'], tags: ['seafood', 'healthy'], preparationTime: 20, calories: 420,
    },
    {
      name: 'Truffle Mushroom Risotto',
      description: 'Creamy arborio rice with wild mushrooms and black truffle oil.',
      price: 19.99, category: catMap.food, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Truffle Mushroom Risotto'], tags: ['vegetarian', 'italian'], preparationTime: 30, calories: 480,
    },
    {
      name: 'Crispy Calamari',
      description: 'Lightly breaded calamari rings fried golden, served with marinara sauce.',
      price: 14.99, category: catMap.food, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Crispy Calamari'], tags: ['starter', 'seafood'], preparationTime: 12, calories: 310,
    },
    {
      name: 'Chicken Shawarma Wrap',
      description: 'Slow-roasted spiced chicken in flatbread with garlic sauce and pickles.',
      price: 13.99, category: catMap.food, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Chicken Shawarma Wrap'], tags: ['wrap', 'chicken'], preparationTime: 15, calories: 550,
    },
    // ── Drinks ──────────────────────────────────────────────────
    {
      name: 'Mango Passion Lemonade',
      description: 'Fresh lemonade blended with ripe mango and passion fruit, garnished with mint.',
      price: 6.99, category: catMap.drinks, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Mango Passion Lemonade'], tags: ['cold', 'tropical'], preparationTime: 5, calories: 150,
    },
    {
      name: 'Iced Rose Latte',
      description: 'Espresso over ice with rose syrup and oat milk.',
      price: 7.49, category: catMap.drinks, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Iced Rose Latte'], tags: ['coffee', 'cold'], preparationTime: 5, calories: 120,
    },
    {
      name: 'Hibiscus Mint Cooler',
      description: 'Hibiscus tea served over crushed ice with fresh mint and honey.',
      price: 5.99, category: catMap.drinks, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Hibiscus Mint Cooler'], tags: ['herbal', 'cold'], preparationTime: 5, calories: 80,
    },
    {
      name: 'Classic Turkish Coffee',
      description: 'Rich Arabic coffee brewed in a traditional copper cezve, served with lokum.',
      price: 4.99, category: catMap.drinks, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Classic Turkish Coffee'], tags: ['hot', 'coffee'], preparationTime: 8, calories: 20,
    },
    {
      name: 'Berry Berry Smoothie',
      description: 'Blend of strawberries, blueberries, banana, and yogurt topped with granola.',
      price: 8.49, category: catMap.drinks, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Berry Berry Smoothie'], tags: ['smoothie', 'healthy'], preparationTime: 7, calories: 280,
    },
    // ── Sweets ──────────────────────────────────────────────────
    {
      name: 'Chocolate Lava Cake',
      description: 'Warm Belgian chocolate cake with molten center, served with vanilla ice cream.',
      price: 10.99, category: catMap.sweets, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Chocolate Lava Cake'], tags: ['chocolate', 'warm'], preparationTime: 18, calories: 620,
    },
    {
      name: 'Kunafa Royale',
      description: 'Traditional kunafa with crispy phyllo, sweet cheese, and rose water syrup.',
      price: 9.99, category: catMap.sweets, isAvailable: true, isFeatured: true,
      image: SAMPLE_MENU_IMAGES['Kunafa Royale'], tags: ['traditional', 'warm'], preparationTime: 15, calories: 510,
    },
    {
      name: 'Crème Brûlée',
      description: 'Classic French vanilla custard with a caramelized sugar crust.',
      price: 8.99, category: catMap.sweets, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Crème Brûlée'], tags: ['french', 'vanilla'], preparationTime: 5, calories: 380,
    },
    {
      name: 'Baklava Platter',
      description: 'Pistachio and walnut baklava soaked in honey syrup — 6 pieces.',
      price: 7.99, category: catMap.sweets, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Baklava Platter'], tags: ['traditional', 'nuts'], preparationTime: 5, calories: 420,
    },
    {
      name: 'Mango Cheesecake',
      description: 'No-bake cheesecake topped with fresh mango compote and whipped cream.',
      price: 9.49, category: catMap.sweets, isAvailable: true, isFeatured: false,
      image: SAMPLE_MENU_IMAGES['Mango Cheesecake'], tags: ['cheesecake', 'mango'], preparationTime: 5, calories: 450,
    },
  ]);

  console.log('✅ Auto-seeded: 3 categories + 15 menu items');
}

startServer();
