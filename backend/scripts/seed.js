// Add an admin user and a few games to a local MongoDB
// Usage: npm run seed (needs DATABASE_URL in .env)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Game = require('../models/Game');

const games = [
  { rawgId: 3498, price: 29.99, rentalPrice: 4.99, stock: 10, availableForRent: true },
  { rawgId: 3328, price: 39.99, rentalPrice: 5.99, stock: 5, availableForRent: true },
  { rawgId: 4200, price: 19.99, rentalPrice: 2.99, stock: 0, availableForRent: false },
];

(async () => {
  await mongoose.connect(process.env.DATABASE_URL);
  await User.deleteMany({ email: 'admin@example.com' });
  await User.create({
    name: 'Demo Admin',
    email: 'admin@example.com',
    password: await bcrypt.hash('Admin123!', 10),
    role: 'admin',
  });
  for (const g of games) await Game.updateOne({ rawgId: g.rawgId }, g, { upsert: true });
  console.log('Seeded: admin@example.com / Admin123! and', games.length, 'games');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
