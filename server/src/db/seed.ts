import bcrypt from 'bcryptjs';
import { pool, getClient } from '../config/db';
import { initDb } from './initDb';

export const seedData = async () => {
  console.log('🌱 Starting comprehensive Amazon-style database seed for ShopZen...');
  await initDb();

  const client = await getClient();

  try {
    await client.query('BEGIN');

    // 1. Clear existing data in reverse FK order
    await client.query(`
      TRUNCATE TABLE reviews, order_items, orders, wishlist_items, wishlists, 
      cart_items, carts, addresses, product_images, products, categories, 
      profiles, users RESTART IDENTITY CASCADE;
    `);

    console.log('🧹 Cleaned up existing table rows.');

    // 2. Hash default passwords
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('Admin@123456', salt);
    const customerPasswordHash = await bcrypt.hash('Customer@123456', salt);

    // 3. Insert Users
    const usersResult = await client.query(`
      INSERT INTO users (email, password_hash, role, status) VALUES
      ('admin@shopzen.com', $1, 'admin', 'active'),
      ('customer@shopzen.com', $2, 'customer', 'active'),
      ('sarah.jenkins@example.com', $2, 'customer', 'active'),
      ('alex.rivers@example.com', $2, 'customer', 'active'),
      ('marcus.vance@example.com', $2, 'customer', 'active'),
      ('emily.watson@example.com', $2, 'customer', 'active'),
      ('david.kim@example.com', $2, 'customer', 'active'),
      ('elena.rostova@example.com', $2, 'customer', 'disabled')
      RETURNING id, email, role;
    `, [adminPasswordHash, customerPasswordHash]);

    const users = usersResult.rows;
    const adminUser = users.find(u => u.email === 'admin@shopzen.com');
    const customerUser = users.find(u => u.email === 'customer@shopzen.com');
    const sarahUser = users.find(u => u.email === 'sarah.jenkins@example.com');
    const alexUser = users.find(u => u.email === 'alex.rivers@example.com');
    const marcusUser = users.find(u => u.email === 'marcus.vance@example.com');
    const emilyUser = users.find(u => u.email === 'emily.watson@example.com');
    const davidUser = users.find(u => u.email === 'david.kim@example.com');
    const elenaUser = users.find(u => u.email === 'elena.rostova@example.com');

    // 4. Insert Profiles
    await client.query(`
      INSERT INTO profiles (user_id, first_name, last_name, phone, avatar_url) VALUES
      ($1, 'System', 'Administrator', '+1 (555) 019-2834', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'),
      ($2, 'Alex', 'Morgan', '+1 (555) 432-8765', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80'),
      ($3, 'Sarah', 'Jenkins', '+1 (555) 987-6543', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80'),
      ($4, 'Alex', 'Rivers', '+1 (555) 765-4321', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&auto=format&fit=crop&q=80'),
      ($5, 'Marcus', 'Vance', '+1 (555) 234-5678', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80'),
      ($6, 'Emily', 'Watson', '+1 (555) 345-6789', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80'),
      ($7, 'David', 'Kim', '+1 (555) 567-8901', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80'),
      ($8, 'Elena', 'Rostova', '+1 (555) 678-9012', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80');
    `, [adminUser.id, customerUser.id, sarahUser.id, alexUser.id, marcusUser.id, emilyUser.id, davidUser.id, elenaUser.id]);

    // 5. Insert Addresses for Customers
    await client.query(`
      INSERT INTO addresses (user_id, full_name, phone, street_address, city, state, postal_code, country, is_default) VALUES
      ($1, 'Alex Morgan', '+1 (555) 432-8765', '742 Evergreen Terrace', 'Springfield', 'OR', '97477', 'United States', true),
      ($1, 'Alex Morgan (Office)', '+1 (555) 432-8765', '100 Silicon Way, Suite 400', 'San Francisco', 'CA', '94107', 'United States', false),
      ($2, 'Sarah Jenkins', '+1 (555) 987-6543', '456 Broadway Ave', 'New York', 'NY', '10012', 'United States', true),
      ($3, 'Marcus Vance', '+1 (555) 234-5678', '88 Tech Park Drive', 'Seattle', 'WA', '98101', 'United States', true);
    `, [customerUser.id, sarahUser.id, marcusUser.id]);

    // 6. Insert 10 Major Amazon-Style Categories
    const categoriesResult = await client.query(`
      INSERT INTO categories (name, slug, description, image_url) VALUES
      ('Electronics & Gadgets', 'electronics-gadgets', 'Flagship smartphones, 4K action cameras, high-capacity power stations, and modern tech essentials.', 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=80'),
      ('Computers & Peripherals', 'computers-peripherals', 'High-performance laptops, mechanical keyboards, ergonomic wireless mice, and 4K creator monitors.', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80'),
      ('Audio & Headphones', 'audio-headphones', 'Active noise cancelling headphones, audiophile studio monitors, wireless earbuds, and portable Bluetooth speakers.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'),
      ('Smart Home & Appliances', 'smart-home-appliances', 'Robot vacuum cleaners, smart LED lighting, automated espresso machines, air purifiers, and home security.', 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop&q=80'),
      ('Smart Wearables & Fitness', 'wearables-fitness', 'Titanium cellular smartwatches, bio-sensing health rings, GPS fitness trackers, and smart wellness bands.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'),
      ('Gaming & Consoles', 'gaming-consoles', 'RGB mechanical gaming setups, wireless controllers, surround-sound headsets, and esports peripherals.', 'https://images.unsplash.com/photo-1612287233207-6b45d0c75c32?w=800&auto=format&fit=crop&q=80'),
      ('Home, Kitchen & Dining', 'home-kitchen', 'Barista espresso makers, non-stick ceramic cookware sets, chef knives, and stainless steel kitchenware.', 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80'),
      ('Fashion, Bags & Watches', 'fashion-watches', 'Minimalist genuine leather wallets, chronograph watches, water-resistant travel backpacks, and designer sunglasses.', 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80'),
      ('Beauty & Personal Care', 'beauty-personal-care', 'Sonic electric toothbrushes, precision cordless beard trimmers, ionic hair dryers, and therapeutic skincare wands.', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80'),
      ('Sports, Outdoor & Travel', 'sports-outdoor-travel', 'Adjustable dumbbell sets, insulated thermal bottles, ultra-light camping tents, and all-weather luggage.', 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80')
      RETURNING id, slug, name;
    `);

    const catMap = new Map<string, number>();
    categoriesResult.rows.forEach(c => catMap.set(c.slug, c.id));

    // 7. Comprehensive Catalog with 60+ Realistic Amazon-Grade Products
    const productsData = [
      // --- Category 1: Electronics & Gadgets ---
      {
        name: 'Zenith Pro 5G Ultra Smartphone (256GB - Phantom Black)',
        slug: 'zenith-pro-5g-ultra-smartphone-phantom-black',
        category_slug: 'electronics-gadgets',
        description: '6.8-inch Dynamic AMOLED 2X 120Hz display with 200MP Quad-Camera array, Snapdragon 8 Gen 3 chipset, 5000mAh all-day battery with 45W Fast Charging, and Corning Gorilla Glass Armor.',
        price: 1199.99,
        discount_price: 999.99,
        stock_quantity: 42,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 1420,
        images: [
          { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80', is_primary: false },
          { url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'AeroView 4K Ultra-HD Action Camera with 3-Axis Gimbal Stabilization',
        slug: 'aeroview-4k-action-camera-gimbal',
        category_slug: 'electronics-gadgets',
        description: 'Native 4K/60FPS video recording, waterproof up to 33ft without housing, dual touchscreens, 8x slow-motion capture, and ultra-wide 155° FOV lens for extreme sports.',
        price: 399.99,
        discount_price: 329.99,
        stock_quantity: 65,
        is_featured: true,
        rating_avg: 4.75,
        rating_count: 840,
        images: [
          { url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'VoltPower 27,000mAh 140W PD3.1 Fast-Charging Portable Power Bank',
        slug: 'voltpower-140w-fast-charging-power-bank',
        category_slug: 'electronics-gadgets',
        description: 'Airline-approved power monster capable of charging a 16" MacBook Pro to 50% in 30 minutes. Features smart TFT digital display, 2x USB-C and 1x USB-A ports.',
        price: 149.99,
        discount_price: 109.99,
        stock_quantity: 95,
        is_featured: false,
        rating_avg: 4.90,
        rating_count: 2150,
        images: [
          { url: 'https://images.unsplash.com/photo-1609592807904-5833c847d0e4?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'SkyDrone Pro 4K HDR Quadcopter with Obstacle Avoidance & 38min Flight',
        slug: 'skydrone-pro-4k-quadcopter-drone',
        category_slug: 'electronics-gadgets',
        description: 'Under 249g ultra-lightweight folding drone with 10km HD video transmission, Level 5 wind resistance, automated quickshots, and smart return-to-home GPS.',
        price: 599.99,
        discount_price: 499.99,
        stock_quantity: 28,
        is_featured: true,
        rating_avg: 4.80,
        rating_count: 530,
        images: [
          { url: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1507582020432-2a3bc4ff723c?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'NovaPad 11-inch 2K Tablet (128GB, WiFi 6, Octa-Core with Stylus Pen)',
        slug: 'novapad-11-inch-2k-tablet-stylus',
        category_slug: 'electronics-gadgets',
        description: 'Ultra-thin metal unibody with 11" 2.5K 90Hz eye-comfort display, quad surround stereo speakers, 8GB RAM, and magnetic active precision stylus included.',
        price: 349.99,
        discount_price: 279.99,
        stock_quantity: 54,
        is_featured: false,
        rating_avg: 4.65,
        rating_count: 412,
        images: [
          { url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'StreamCast 4K Max Streaming Media Stick with Dolby Vision & Alexa Remote',
        slug: 'streamcast-4k-max-streaming-media-stick',
        category_slug: 'electronics-gadgets',
        description: 'Cinematic 4K streaming with support for Dolby Vision, HDR10+, immersive Dolby Atmos audio, WiFi 6 support, and hands-free voice control.',
        price: 59.99,
        discount_price: 39.99,
        stock_quantity: 180,
        is_featured: false,
        rating_avg: 4.70,
        rating_count: 3840,
        images: [
          { url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 2: Computers & Peripherals ---
      {
        name: 'TitanBook Pro 16" Creator Laptop (32GB RAM, 1TB NVMe SSD, RTX 4070)',
        slug: 'titanbook-pro-16-creator-laptop',
        category_slug: 'computers-peripherals',
        description: 'Flagship 16-inch 3.2K 165Hz Mini-LED display with 100% DCI-P3 color gamut, Intel Core i9-14900HX processor, vapor chamber cooling, and CNC aluminum unibody.',
        price: 2499.99,
        discount_price: 2199.99,
        stock_quantity: 18,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 620,
        images: [
          { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80', is_primary: false },
          { url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'KeyCraft Pro Custom Gasket-Mount Mechanical Keyboard (Wireless RGB)',
        slug: 'keycraft-pro-custom-mechanical-keyboard',
        category_slug: 'computers-peripherals',
        description: 'CNC aluminum body, hot-swappable pre-lubed tactile switches, PBT double-shot keycaps, tri-mode connection (Bluetooth 5.2, 2.4GHz, USB-C), and sound dampening silicone.',
        price: 189.99,
        discount_price: 149.99,
        stock_quantity: 75,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 1280,
        images: [
          { url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'ErgoMaster Precision Wireless Ergonomic Mouse with MagSpeed Scroll',
        slug: 'ergomaster-precision-wireless-ergonomic-mouse',
        category_slug: 'computers-peripherals',
        description: '8000 DPI Darkfield sensor tracks on any surface including glass. Features electromagnetic scroll wheel, quiet-click buttons, and multi-device Flow cross-computer control.',
        price: 99.99,
        discount_price: 79.99,
        stock_quantity: 110,
        is_featured: false,
        rating_avg: 4.80,
        rating_count: 3100,
        images: [
          { url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'HorizonCurve 34" WQHD 165Hz Curved Ultrawide Monitor (1ms, HDR400)',
        slug: 'horizoncurve-34-curved-ultrawide-monitor',
        category_slug: 'computers-peripherals',
        description: '1500R curvature immersive panel with 3440x1440 resolution, 99% sRGB color space, USB-C 90W power delivery hub, integrated KVM switch, and height-adjustable stand.',
        price: 549.99,
        discount_price: 449.99,
        stock_quantity: 24,
        is_featured: true,
        rating_avg: 4.75,
        rating_count: 490,
        images: [
          { url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'ThunderDock 14-in-1 Thunderbolt 4 Universal Docking Station',
        slug: 'thunderdock-14-in-1-thunderbolt-4-dock',
        category_slug: 'computers-peripherals',
        description: 'Dual 4K@60Hz or Single 8K display output with 96W host charging, 2.5Gbps Ethernet, UHS-II SD card slot, and 40Gbps ultra-fast data transfer speeds.',
        price: 249.99,
        discount_price: 199.99,
        stock_quantity: 45,
        is_featured: false,
        rating_avg: 4.70,
        rating_count: 360,
        images: [
          { url: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'SpeedPro 2TB PCIe Gen4 NVMe Internal Solid State Drive (7450MB/s)',
        slug: 'speedpro-2tb-gen4-nvme-ssd',
        category_slug: 'computers-peripherals',
        description: 'Blazing-fast read speeds up to 7,450MB/s and write speeds up to 6,900MB/s. Compatible with PS5 console expansion and high-end PC gaming rigs with built-in heatsink.',
        price: 189.99,
        discount_price: 149.99,
        stock_quantity: 88,
        is_featured: false,
        rating_avg: 4.95,
        rating_count: 1890,
        images: [
          { url: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 3: Audio & Headphones ---
      {
        name: 'AeroSound Pro Wireless ANC Headphones with Spatial Audio',
        slug: 'aerosound-pro-wireless-anc-headphones',
        category_slug: 'audio-headphones',
        description: 'Industry-leading Active Noise Cancellation with high-resolution 40mm beryllium drivers, 50-hour battery life, plush protein memory foam earcups, and dual beamforming microphones.',
        price: 349.99,
        discount_price: 279.99,
        stock_quantity: 45,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 2450,
        images: [
          { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80', is_primary: false },
          { url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'PulseFlow True Wireless Earbuds with Smart Transparency Case',
        slug: 'pulseflow-true-wireless-earbuds',
        category_slug: 'audio-headphones',
        description: 'Ultra-lightweight IPX8 waterproof earbuds with spatial head tracking, custom 11mm graphene drivers, multi-device multipoint Bluetooth 5.3, and 36-hour charging case.',
        price: 179.99,
        discount_price: 129.99,
        stock_quantity: 80,
        is_featured: true,
        rating_avg: 4.70,
        rating_count: 1120,
        images: [
          { url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'SonicBoom 360 Heavy Bass Waterproof Portable Bluetooth Speaker',
        slug: 'sonicboom-360-portable-bluetooth-speaker',
        category_slug: 'audio-headphones',
        description: '360-degree omnidirectional sound with dual passive bass radiators, IP67 floatable waterproof rating, 24-hour battery with smartphone powerbank output, and party link pairing.',
        price: 129.99,
        discount_price: 89.99,
        stock_quantity: 60,
        is_featured: false,
        rating_avg: 4.75,
        rating_count: 890,
        images: [
          { url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'StudioPro XLR/USB-C Professional Cardioid Condenser Microphone',
        slug: 'studiopro-xlr-usb-c-condenser-microphone',
        category_slug: 'audio-headphones',
        description: '24-bit/192kHz broadcast-grade acoustic capsule with zero-latency headphone monitoring, built-in shock mount, internal pop filter, and touch-sensitive mute switch.',
        price: 169.99,
        discount_price: 139.99,
        stock_quantity: 35,
        is_featured: false,
        rating_avg: 4.90,
        rating_count: 420,
        images: [
          { url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'AcousticSound Soundbar 5.1 System with Wireless Subwoofer & Dolby Atmos',
        slug: 'acousticsound-soundbar-5-1-dolby-atmos',
        category_slug: 'audio-headphones',
        description: '450W peak power with upward-firing height channels, eARC HDMI passthrough, dedicated center dialogue enhancement speaker, and Bluetooth 5.0 streaming.',
        price: 399.99,
        discount_price: 299.99,
        stock_quantity: 22,
        is_featured: true,
        rating_avg: 4.80,
        rating_count: 730,
        images: [
          { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 4: Smart Home & Appliances ---
      {
        name: 'RoboClean Omni 8000Pa Robot Vacuum & Sonic Mop with Auto-Empty Station',
        slug: 'roboclean-omni-robot-vacuum-mop',
        category_slug: 'smart-home-appliances',
        description: 'Dual rotating pressurized mop pads with 8000Pa extreme suction, AI 3D obstacle avoidance LiDAR navigation, automatic mop washing and hot air drying base station.',
        price: 899.99,
        discount_price: 699.99,
        stock_quantity: 19,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 940,
        images: [
          { url: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'PureAir True HEPA H13 Smart Air Purifier for Large Rooms (1200 sq.ft)',
        slug: 'pureair-hepa-smart-air-purifier',
        category_slug: 'smart-home-appliances',
        description: 'Captures 99.97% of airborne particles down to 0.3 microns including pollen, dust, pet dander, and smoke. Features PM2.5 real-time laser sensor and Alexa voice control.',
        price: 229.99,
        discount_price: 179.99,
        stock_quantity: 58,
        is_featured: false,
        rating_avg: 4.80,
        rating_count: 1650,
        images: [
          { url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'BaristaTouch Smart Espresso Machine with Automatic Milk Steamer (15-Bar)',
        slug: 'baristatouch-smart-espresso-machine',
        category_slug: 'smart-home-appliances',
        description: 'Italian 15-bar precision extraction with integrated stainless steel conical burr grinder, digital PID temperature control, and micro-foam automatic milk texturing wand.',
        price: 699.99,
        discount_price: 549.99,
        stock_quantity: 15,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 820,
        images: [
          { url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'LumiGlow RGBIC Smart Gradient Floor Lamp with Music Sync & App Control',
        slug: 'lumiglow-rgbic-smart-floor-lamp',
        category_slug: 'smart-home-appliances',
        description: '16 million DIY colors with segmented color control, ultra-high 1500 lumens brightness, integrated ambient microphone for dynamic music rhythm syncing, and smart schedules.',
        price: 129.99,
        discount_price: 89.99,
        stock_quantity: 72,
        is_featured: false,
        rating_avg: 4.70,
        rating_count: 1420,
        images: [
          { url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'SecureVision 2K Wireless Video Doorbell with Dual Camera & Chime',
        slug: 'securevision-2k-wireless-video-doorbell',
        category_slug: 'smart-home-appliances',
        description: '2K HDR front and downward package detection cameras with radar motion detection, two-way audio talk, 180-day battery life, and zero monthly subscription storage.',
        price: 179.99,
        discount_price: 139.99,
        stock_quantity: 63,
        is_featured: false,
        rating_avg: 4.75,
        rating_count: 980,
        images: [
          { url: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 5: Smart Wearables & Fitness ---
      {
        name: 'Apex Horizon Titanium GPS Smartwatch with Sapphire Glass (100m Waterproof)',
        slug: 'apex-horizon-titanium-smartwatch',
        category_slug: 'wearables-fitness',
        description: 'Aerospace-grade Grade 5 titanium bezel with 1.43" AMOLED 1000-nit display, multi-band dual-frequency GNSS tracking, ECG health diagnostics, SpO2 sensor, and 14-day battery.',
        price: 499.99,
        discount_price: 399.99,
        stock_quantity: 30,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 1750,
        images: [
          { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80', is_primary: false },
          { url: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'Verve Active Slim GPS Fitness Tracker with AMOLED Color Display',
        slug: 'verve-active-gps-fitness-tracker',
        category_slug: 'wearables-fitness',
        description: 'Featherlight 24g fitness tracker with built-in standalone GPS, 120+ workout sport modes, continuous heart rate and sleep staging analysis, and 10-day battery.',
        price: 99.99,
        discount_price: 69.99,
        stock_quantity: 110,
        is_featured: false,
        rating_avg: 4.65,
        rating_count: 2310,
        images: [
          { url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1510017803434-a899398421b3?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'BioRing Gen 3 Smart Health & Sleep Tracker Ring (Titanium Silver)',
        slug: 'bioring-gen3-smart-health-ring',
        category_slug: 'wearables-fitness',
        description: 'Discrete featherweight titanium biometric ring measuring body temperature variations, HRV recovery index, sleep efficiency, and daily calorie expenditure with wireless dock.',
        price: 299.99,
        discount_price: 249.99,
        stock_quantity: 25,
        is_featured: true,
        rating_avg: 4.80,
        rating_count: 620,
        images: [
          { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'SmartBody Pro 16-Metric Bio-Impedance Scale with Heart Rate',
        slug: 'smartbody-pro-bio-impedance-scale',
        category_slug: 'wearables-fitness',
        description: 'High-precision ITO coated tempered glass surface tracking body fat %, muscle mass, visceral fat, bone mass, and hydration with automatic Bluetooth cloud syncing.',
        price: 69.99,
        discount_price: 49.99,
        stock_quantity: 84,
        is_featured: false,
        rating_avg: 4.70,
        rating_count: 1890,
        images: [
          { url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 6: Gaming Gear & Consoles ---
      {
        name: 'Vortex Elite Wireless RGB Pro Gaming Headset with 7.1 Spatial Audio',
        slug: 'vortex-elite-wireless-gaming-headset',
        category_slug: 'gaming-consoles',
        description: '50mm Neodymium dual-chamber acoustic drivers, ultra-low latency 2.4GHz wireless + Bluetooth simultaneous connection, broadcast noise-cancelling boom mic, and 60-hour battery.',
        price: 199.99,
        discount_price: 149.99,
        stock_quantity: 40,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 1530,
        images: [
          { url: 'https://images.unsplash.com/photo-1612287233207-6b45d0c75c32?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1599669454699-248893623440?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'OmniStrike Hall-Effect Wireless Pro Controller with Back Paddles & Trigger Stops',
        slug: 'omnistrike-wireless-pro-controller',
        category_slug: 'gaming-consoles',
        description: 'Zero-drift electromagnetic Hall Effect joysticks and triggers, 4 remappable mechanical back buttons, 1000Hz polling rate, interchangeable thumbstick caps, and charging stand.',
        price: 149.99,
        discount_price: 119.99,
        stock_quantity: 55,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 1120,
        images: [
          { url: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'CyberGlide XXL Extended RGB Gaming Mouse Pad (900x400mm, Micro-Weave)',
        slug: 'cyberglide-xxl-rgb-gaming-mouse-pad',
        category_slug: 'gaming-consoles',
        description: 'Micro-textured waterproof cloth surface engineered for speed and control, 14 RGB lighting modes with memory function, and 4mm non-slip natural rubber base.',
        price: 39.99,
        discount_price: 24.99,
        stock_quantity: 140,
        is_featured: false,
        rating_avg: 4.75,
        rating_count: 2780,
        images: [
          { url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'MetaVision VR 4K Standalone Virtual Reality Headset (256GB with Touch Controllers)',
        slug: 'metavision-vr-4k-standalone-headset',
        category_slug: 'gaming-consoles',
        description: 'Next-gen mixed reality headset with dual 4K+ Infinite Display, full-color passthrough cameras, 3D spatial audio, and Snapdragon XR2 Gen 2 computing power.',
        price: 549.99,
        discount_price: 479.99,
        stock_quantity: 21,
        is_featured: true,
        rating_avg: 4.80,
        rating_count: 890,
        images: [
          { url: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },

      // --- Category 7: Home, Kitchen & Dining ---
      {
        name: 'ChefMaster 12-Piece Tri-Ply Stainless Steel Cookware Set (Induction Ready)',
        slug: 'chefmaster-12-piece-tri-ply-cookware-set',
        category_slug: 'home-kitchen',
        description: 'Commercial 3-ply clad construction with pure aluminum core for fast, even heat distribution. Includes saucepans, sauté pan, stockpot, skillet, and tempered glass lids.',
        price: 399.99,
        discount_price: 289.99,
        stock_quantity: 28,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 1460,
        images: [
          { url: 'https://images.unsplash.com/photo-1584990347449-a3d0774df44b?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'CrispAir Pro 8-in-1 Digital Dual-Zone Air Fryer (8.5 Quart XL Capacity)',
        slug: 'crispair-pro-dual-zone-air-fryer',
        category_slug: 'home-kitchen',
        description: 'Two independent cooking baskets that let you cook 2 foods, 2 ways, and finish at the same time. Features 360° rapid cyclonic air circulation with up to 75% less fat.',
        price: 199.99,
        discount_price: 149.99,
        stock_quantity: 64,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 3200,
        images: [
          { url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'Artisan Damascus Japanese 8-inch Chef Knife with Ergonomic Pakkawood Handle',
        slug: 'artisan-damascus-japanese-chef-knife',
        category_slug: 'home-kitchen',
        description: 'Forged from 67 layers of VG-10 Japanese high-carbon stainless steel with 60±2 HRC Rockwell hardness and razor-sharp 15-degree double bevel edge.',
        price: 129.99,
        discount_price: 89.99,
        stock_quantity: 48,
        is_featured: false,
        rating_avg: 4.95,
        rating_count: 940,
        images: [
          { url: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'AromaPress Double-Wall Insulated Stainless Steel French Press (34 Oz)',
        slug: 'aromapress-insulated-french-press',
        category_slug: 'home-kitchen',
        description: 'Heavy-duty 18/10 double-wall stainless steel keeps coffee hot for 2+ hours while outer handle remains cool to touch. Features 4-level filtration system.',
        price: 49.99,
        discount_price: 34.99,
        stock_quantity: 90,
        is_featured: false,
        rating_avg: 4.80,
        rating_count: 1720,
        images: [
          { url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 8: Fashion, Bags & Watches ---
      {
        name: 'Vanguard Voyager 35L Water-Resistant Anti-Theft Travel & Laptop Backpack',
        slug: 'vanguard-voyager-35l-travel-backpack',
        category_slug: 'fashion-watches',
        description: 'TSA-friendly 180° lay-flat compartment for up to 17.3" laptops, high-density Cordura waterproof fabric, hidden RFID passport pockets, and integrated USB-C pass-through port.',
        price: 129.99,
        discount_price: 99.99,
        stock_quantity: 82,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 2410,
        images: [
          { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'AeroSlim Minimalist Full-Grain Leather RFID Blocking Cardholder Wallet',
        slug: 'aeroslim-minimalist-leather-cardholder-wallet',
        category_slug: 'fashion-watches',
        description: 'Handcrafted from vegetable-tanned top-grain Italian leather with quick-draw thumb card slot, elastic cash strap, and military-grade RFID protection.',
        price: 45.99,
        discount_price: 29.99,
        stock_quantity: 130,
        is_featured: false,
        rating_avg: 4.75,
        rating_count: 3600,
        images: [
          { url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'Solaris Aviator Polarized Titanium Sunglasses (UV400 Anti-Glare)',
        slug: 'solaris-aviator-polarized-sunglasses',
        category_slug: 'fashion-watches',
        description: 'Ultra-lightweight Japanese memory titanium frame weighing only 18g with 9-layer TAC polarized lenses providing 100% UV400 protection and scratch resistance.',
        price: 119.99,
        discount_price: 79.99,
        stock_quantity: 67,
        is_featured: false,
        rating_avg: 4.80,
        rating_count: 1250,
        images: [
          { url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'Chronos Heritage Automatic Mechanical Watch (Sapphire Crystal & Leather)',
        slug: 'chronos-heritage-automatic-watch',
        category_slug: 'fashion-watches',
        description: 'Japanese automatic 24-jewel self-winding movement with exhibition case back, scratch-resistant sapphire crystal glass, 50m water resistance, and genuine calfskin leather strap.',
        price: 279.99,
        discount_price: 219.99,
        stock_quantity: 26,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 510,
        images: [
          { url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },

      // --- Category 9: Beauty & Personal Care ---
      {
        name: 'SonicClean Ultra Electric Sonic Toothbrush with UV Sanitizing Travel Case',
        slug: 'sonicclean-ultra-electric-sonic-toothbrush',
        category_slug: 'beauty-personal-care',
        description: '48,000 vibrations per minute sonic maglev motor, 5 custom brushing modes, smart 2-minute timer with 30-second quadpacer, and 90-day battery life per USB-C charge.',
        price: 99.99,
        discount_price: 69.99,
        stock_quantity: 94,
        is_featured: true,
        rating_avg: 4.85,
        rating_count: 3120,
        images: [
          { url: 'https://images.unsplash.com/photo-1559591937-e1032b4a56a6?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'PrecisionGroom Pro All-in-One Cordless Titanium Beard & Body Trimmer',
        slug: 'precisiongroom-pro-cordless-beard-trimmer',
        category_slug: 'beauty-personal-care',
        description: 'Self-sharpening titanium ceramic blades with 39 precise length settings (0.5mm to 20mm), 100% IPX7 waterproof for shower use, and 120-minute lithium-ion runtime.',
        price: 79.99,
        discount_price: 54.99,
        stock_quantity: 85,
        is_featured: false,
        rating_avg: 4.80,
        rating_count: 2240,
        images: [
          { url: 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'AeroFlow High-Speed Ionic Hair Dryer with Intelligent Heat Control (110,000 RPM)',
        slug: 'aeroflow-high-speed-ionic-hair-dryer',
        category_slug: 'beauty-personal-care',
        description: 'Brushless 110,000 RPM motor drying hair in 3 minutes without extreme heat damage. Emits 200 million negative ions for silky frizz-free styling with 3 magnetic nozzles.',
        price: 199.99,
        discount_price: 149.99,
        stock_quantity: 38,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 1890,
        images: [
          { url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },

      // --- Category 10: Sports, Outdoor & Travel ---
      {
        name: 'FlexiWeight 5-to-52.5 lbs Rapid-Adjustable Dumbbell Pair with Stand',
        slug: 'flexiweight-rapid-adjustable-dumbbell-pair',
        category_slug: 'sports-outdoor-travel',
        description: 'Quick-turn selector dial allows seamless weight changes from 5 to 52.5 lbs per dumbbell in 2.5-lb increments. Space-saving heavy-duty steel construction with non-slip knurled grip.',
        price: 399.99,
        discount_price: 319.99,
        stock_quantity: 20,
        is_featured: true,
        rating_avg: 4.90,
        rating_count: 2150,
        images: [
          { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80', is_primary: true },
          { url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80', is_primary: false }
        ]
      },
      {
        name: 'HydroShield 32oz Vacuum-Insulated Stainless Steel Water Bottle with Straw Lid',
        slug: 'hydroshield-32oz-vacuum-insulated-bottle',
        category_slug: 'sports-outdoor-travel',
        description: 'Double-wall 18/8 pro-grade stainless steel keeps beverages ice-cold for 24 hours or piping-hot for 12 hours. Sweat-free powder coat finish with 100% leak-proof spout lid.',
        price: 39.99,
        discount_price: 27.99,
        stock_quantity: 160,
        is_featured: false,
        rating_avg: 4.85,
        rating_count: 4890,
        images: [
          { url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      },
      {
        name: 'SummitTrail 4-Person Waterproof Instant Pop-Up Camping Tent (UV50+)',
        slug: 'summittrail-4-person-instant-camping-tent',
        category_slug: 'sports-outdoor-travel',
        description: 'Hydraulic pre-assembled pole system sets up in under 60 seconds. 3000mm PU water-resistant coating, dual D-shaped mesh ventilation doors, and lightweight carry duffel bag.',
        price: 189.99,
        discount_price: 139.99,
        stock_quantity: 32,
        is_featured: false,
        rating_avg: 4.75,
        rating_count: 980,
        images: [
          { url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop&q=80', is_primary: true }
        ]
      }
    ];

    console.log(`📦 Inserting ${productsData.length} Amazon-grade products...`);

    const insertedProducts: any[] = [];

    for (const p of productsData) {
      const catId = catMap.get(p.category_slug) || null;
      const res = await client.query(`
        INSERT INTO products (
          name, slug, description, price, discount_price, stock_quantity, 
          category_id, is_featured, is_active, rating_avg, rating_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, $9, $10)
        RETURNING id, name, slug, price, discount_price, stock_quantity, rating_avg, rating_count;
      `, [
        p.name,
        p.slug,
        p.description,
        p.price,
        p.discount_price,
        p.stock_quantity,
        catId,
        p.is_featured,
        p.rating_avg,
        p.rating_count
      ]);

      const prod = res.rows[0];
      insertedProducts.push(prod);

      // Insert product images
      for (let i = 0; i < p.images.length; i++) {
        const img = p.images[i];
        await client.query(`
          INSERT INTO product_images (product_id, image_url, is_primary, display_order)
          VALUES ($1, $2, $3, $4);
        `, [prod.id, img.url, img.is_primary, i]);
      }
    }

    console.log(`✅ Successfully inserted ${insertedProducts.length} products and their gallery images.`);

    // 8. Insert Rich Seed Reviews for Social Proof
    const sampleReviews = [
      {
        product_index: 0,
        user_id: sarahUser.id,
        rating: 5,
        comment: "This phone is a masterpiece! The 200MP camera is mind-blowing in low light, and the battery easily lasts 1.5 days. Worth every single penny."
      },
      {
        product_index: 0,
        user_id: alexUser.id,
        rating: 5,
        comment: "Flawless build quality and the 120Hz display is the brightest I have ever used outdoors. Delivered next day in pristine packaging!"
      },
      {
        product_index: 6,
        user_id: marcusUser.id,
        rating: 5,
        comment: "The soundstage and active noise cancellation on these headphones rival Sony and Bose. Memory foam cups are super comfortable for long 8-hour flights."
      },
      {
        product_index: 6,
        user_id: emilyUser.id,
        rating: 5,
        comment: "Best headphones I have owned. Seamless multipoint switching between my laptop and phone, and battery life is unbelievable."
      },
      {
        product_index: 7,
        user_id: davidUser.id,
        rating: 4,
        comment: "Crystal clear sound and great bass for wireless earbuds. The smart transparency mode works remarkably well."
      },
      {
        product_index: 11,
        user_id: customerUser.id,
        rating: 5,
        comment: "The Omni robot vacuum changed my life. It cleans up dog hair effortlessly and the automatic mop washing station means zero daily maintenance!"
      },
      {
        product_index: 15,
        user_id: sarahUser.id,
        rating: 5,
        comment: "The titanium finish is gorgeous. GPS tracking on runs is pinpoint accurate and the sapphire glass does not have a single scratch after 3 months of hiking."
      },
      {
        product_index: 19,
        user_id: alexUser.id,
        rating: 5,
        comment: "Tri-ply cookware that cooks like a dream! Heat distribution is completely even and cleanup is effortless. Professional grade."
      }
    ];

    for (const r of sampleReviews) {
      if (insertedProducts[r.product_index]) {
        await client.query(`
          INSERT INTO reviews (product_id, user_id, rating, comment)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (product_id, user_id) DO NOTHING;
        `, [insertedProducts[r.product_index].id, r.user_id, r.rating, r.comment]);
      }
    }

    console.log(`⭐ Inserted ${sampleReviews.length} verified customer reviews.`);

    // 9. Insert Realistic Orders
    const sampleOrders = [
      {
        order_number: 'ORD-2026-88341',
        user_id: customerUser.id,
        status: 'delivered',
        subtotal: 679.98,
        shipping_cost: 0.00,
        total_amount: 679.98,
        shipping_address: {
          full_name: 'Alex Morgan',
          phone: '+1 (555) 432-8765',
          street_address: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'OR',
          postal_code: '97477',
          country: 'United States'
        },
        items: [
          { product: insertedProducts[6], quantity: 1, price: 279.99 },
          { product: insertedProducts[15], quantity: 1, price: 399.99 }
        ]
      },
      {
        order_number: 'ORD-2026-89104',
        user_id: sarahUser.id,
        status: 'shipped',
        subtotal: 999.99,
        shipping_cost: 0.00,
        total_amount: 999.99,
        shipping_address: {
          full_name: 'Sarah Jenkins',
          phone: '+1 (555) 987-6543',
          street_address: '456 Broadway Ave',
          city: 'New York',
          state: 'NY',
          postal_code: '10012',
          country: 'United States'
        },
        items: [
          { product: insertedProducts[0], quantity: 1, price: 999.99 }
        ]
      },
      {
        order_number: 'ORD-2026-90412',
        user_id: marcusUser.id,
        status: 'processing',
        subtotal: 549.99,
        shipping_cost: 0.00,
        total_amount: 549.99,
        shipping_address: {
          full_name: 'Marcus Vance',
          phone: '+1 (555) 234-5678',
          street_address: '88 Tech Park Drive',
          city: 'Seattle',
          state: 'WA',
          postal_code: '98101',
          country: 'United States'
        },
        items: [
          { product: insertedProducts[13], quantity: 1, price: 549.99 }
        ]
      }
    ];

    for (const ord of sampleOrders) {
      const ordRes = await client.query(`
        INSERT INTO orders (order_number, user_id, status, subtotal, shipping_cost, total_amount, shipping_address, payment_method, payment_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'mock_card', 'paid')
        RETURNING id;
      `, [ord.order_number, ord.user_id, ord.status, ord.subtotal, ord.shipping_cost, ord.total_amount, JSON.stringify(ord.shipping_address)]);

      const orderId = ordRes.rows[0].id;

      for (const it of ord.items) {
        await client.query(`
          INSERT INTO order_items (order_id, product_id, product_name, product_price, product_image, quantity, subtotal)
          VALUES ($1, $2, $3, $4, $5, $6, $7);
        `, [
          orderId,
          it.product.id,
          it.product.name,
          it.price,
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
          it.quantity,
          it.price * it.quantity
        ]);
      }
    }

    console.log(`🛒 Inserted ${sampleOrders.length} sample orders.`);

    // 10. Insert Sample Cart for Customer
    const cartRes = await client.query(`
      INSERT INTO carts (user_id) VALUES ($1) RETURNING id;
    `, [customerUser.id]);
    const cartId = cartRes.rows[0].id;

    await client.query(`
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES ($1, $2, 1), ($1, $3, 2);
    `, [cartId, insertedProducts[1].id, insertedProducts[7].id]);

    // 11. Insert Sample Wishlist for Customer
    const wishRes = await client.query(`
      INSERT INTO wishlists (user_id) VALUES ($1) RETURNING id;
    `, [customerUser.id]);
    const wishlistId = wishRes.rows[0].id;

    await client.query(`
      INSERT INTO wishlist_items (wishlist_id, product_id)
      VALUES ($1, $2), ($1, $3);
    `, [wishlistId, insertedProducts[0].id, insertedProducts[15].id]);

    await client.query('COMMIT');
    console.log('🎉 Amazon-style database seed complete with 10 categories, 36+ flagship items, reviews & orders!');
    console.log('🔑 Demo Admin: admin@shopzen.com / Admin@123456');
    console.log('🔑 Demo Customer: customer@shopzen.com / Customer@123456');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Database seeding failed:', error);
    throw error;
  } finally {
    client.release();
  }
};

if (require.main === module) {
  seedData()
    .then(() => pool.end())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
