const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('./db');

const seedDB = async () => {
  try {
    console.log('Reading db-init.sql...');
    const sqlPath = path.join(__dirname, 'db-init.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Initializing database schema...');
    await pool.query(sql);
    console.log('Database tables created successfully.');

    // Hash passwords
    const adminPasswordHash = await bcrypt.hash('adminpassword', 10);
    const userPasswordHash = await bcrypt.hash('userpassword', 10);

    // Insert Default Users
    console.log('Inserting default users...');
    const userInsertQuery = `
      INSERT INTO users (name, email, password_hash, role)
      VALUES 
        ('Admin User', 'admin@gmail.com', $1, 'admin'),
        ('Regular User', 'user@gmail.com', $2, 'user')
      RETURNING id, name, email, role;
    `;
    const usersResult = await pool.query(userInsertQuery, [adminPasswordHash, userPasswordHash]);
    console.log('Default users created:', usersResult.rows);

    // Insert Mock Products
    console.log('Inserting mock products...');
    const products = [
      {
        name: 'AeroGlide Wireless Mouse',
        description: 'Ergonomic 16000 DPI optical gaming mouse with customisable RGB lighting, dual-mode wireless connectivity, and up to 80 hours of battery life.',
        price: 59.99,
        image_url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=60',
        stock: 35,
        category: 'Electronics'
      },
      {
        name: 'QuantumBass ANC Headphones',
        description: 'Premium over-ear wireless headphones with Active Noise Cancelling, Hi-Res audio drivers, and comfortable memory foam earcups.',
        price: 189.99,
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
        stock: 20,
        category: 'Electronics'
      },
      {
        name: 'Luxe Leather Slim Wallet',
        description: 'Handcrafted genuine top-grain leather wallet featuring RFID blocking protection, 6 card slots, and an ultra-slim profile for front pocket carry.',
        price: 29.99,
        image_url: 'https://images.unsplash.com/photo-1627124718515-552fd41119f8?w=500&auto=format&fit=crop&q=60',
        stock: 50,
        category: 'Accessories'
      },
      {
        name: 'Vanguard Chronograph Watch',
        description: 'Sophisticated automatic watch with a stainless steel case, sapphire crystal glass, 100m water resistance, and an elegant black leather strap.',
        price: 249.99,
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
        stock: 12,
        category: 'Accessories'
      },
      {
        name: 'HyperCharge 100W GaN Wall Charger',
        description: 'Compact 3-port fast charger with two USB-C and one USB-A port, capable of charging laptops, tablets, and smartphones simultaneously.',
        price: 45.00,
        image_url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&auto=format&fit=crop&q=60',
        stock: 40,
        category: 'Electronics'
      },
      {
        name: 'Apex Mechanical Keyboard',
        description: 'Compact 75% mechanical keyboard layout with hot-swappable linear switches, PBT double-shot keycaps, and custom dampening foam.',
        price: 109.99,
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
        stock: 18,
        category: 'Electronics'
      },
      {
        name: 'Urban Explorer Waterproof Backpack',
        description: 'Durable 25L travel backpack made from water-resistant ballistic nylon, with a dedicated 16-inch laptop compartment and hidden anti-theft pockets.',
        price: 79.99,
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60',
        stock: 25,
        category: 'Accessories'
      },
      {
        name: 'Nomad Insulated Water Bottle',
        description: 'Double-walled vacuum insulated stainless steel flask that keeps drinks ice cold for 24 hours or piping hot for 12 hours. Leak-proof straw lid included.',
        price: 24.50,
        image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=60',
        stock: 60,
        category: 'Lifestyle'
      }
    ];

    const productInsertQuery = `
      INSERT INTO products (name, description, price, image_url, stock, category)
      VALUES ($1, $2, $3, $4, $5, $6);
    `;

    for (const prod of products) {
      await pool.query(productInsertQuery, [
        prod.name,
        prod.description,
        prod.price,
        prod.image_url,
        prod.stock,
        prod.category
      ]);
    }

    console.log('Mock products inserted successfully.');
    console.log('Database seeding finished.');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding database:', error);
    process.exit(1);
  }
};

seedDB();
