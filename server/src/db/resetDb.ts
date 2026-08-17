import { pool } from '../config/db';
import { initDb } from './initDb';

export const resetDb = async () => {
  console.log('⚠️ Dropping all tables in ecommerce_db...');
  const dropTablesSql = `
    DROP TABLE IF EXISTS reviews CASCADE;
    DROP TABLE IF EXISTS order_items CASCADE;
    DROP TABLE IF EXISTS orders CASCADE;
    DROP TABLE IF EXISTS wishlist_items CASCADE;
    DROP TABLE IF EXISTS wishlists CASCADE;
    DROP TABLE IF EXISTS cart_items CASCADE;
    DROP TABLE IF EXISTS carts CASCADE;
    DROP TABLE IF EXISTS addresses CASCADE;
    DROP TABLE IF EXISTS product_images CASCADE;
    DROP TABLE IF EXISTS products CASCADE;
    DROP TABLE IF EXISTS categories CASCADE;
    DROP TABLE IF EXISTS profiles CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
  `;
  try {
    await pool.query(dropTablesSql);
    console.log('✅ Tables dropped.');
    await initDb();
    console.log('✅ Database reset complete.');
  } catch (error) {
    console.error('❌ Failed to reset database:', error);
    throw error;
  }
};

if (require.main === module) {
  resetDb()
    .then(() => pool.end())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
