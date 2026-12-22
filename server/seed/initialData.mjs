import bcrypt from 'bcryptjs'
import { ProductModel } from '../models/Product.mjs'
import { UserModel } from '../models/User.mjs'
import { CouponModel } from '../models/Coupon.mjs'

export const SEED_PRODUCTS = [
  {
    id: 1,
    name: 'Monstera Deliciosa',
    category: 'Indoor Plants',
    price: 189,
    oldPrice: 249,
    rating: 4.9,
    badge: 'Bestseller',
    stock: 18,
    image: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80',
    description: 'Lush tropical foliage with dramatic split leaves for a luxury indoor statement.',
    size: 'M - 2 ft',
    sunlight: 'Bright, indirect light',
    water: 'Every 7-10 days',
    featured: true,
  },
  {
    id: 2,
    name: 'Satin Pothos',
    category: 'Air Purifying Plants',
    price: 149,
    oldPrice: 199,
    rating: 4.8,
    badge: 'New',
    stock: 24,
    image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
    description: 'A trailing green wonder that thrives in low light and adds effortless texture.',
    size: 'S - 1.5 ft',
    sunlight: 'Low to medium',
    water: 'Every 8-12 days',
    featured: true,
  },
  {
    id: 3,
    name: 'Bonsai Ficus',
    category: 'Indoor Plants',
    price: 329,
    oldPrice: 399,
    rating: 5,
    badge: 'Collector Pick',
    stock: 9,
    image: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=900&q=80',
    description: 'Miniature sculptural form with rich foliage, tailored for refined interiors.',
    size: 'M - 2.5 ft',
    sunlight: 'Filtered light',
    water: 'Twice weekly',
    featured: true,
  },
  {
    id: 4,
    name: 'Echeveria Glow',
    category: 'Succulents & Cactus',
    price: 89,
    oldPrice: 119,
    rating: 4.7,
    badge: 'Top Rated',
    stock: 31,
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80',
    description: 'Rosette-shaped succulent with velvety leaves and a sculptural silhouette.',
    size: 'S - 8 in',
    sunlight: 'Bright direct sun',
    water: 'Every 2-3 weeks',
    featured: false,
  },
  {
    id: 5,
    name: 'Peace Lily',
    category: 'Flowering Plants',
    price: 169,
    oldPrice: 229,
    rating: 4.9,
    badge: 'Featured',
    stock: 12,
    image: 'https://images.unsplash.com/photo-1520412099551-62b6bafeb5bb?auto=format&fit=crop&w=900&q=80',
    description: 'Elegant flowering foliage for calm, wellness-inspired spaces.',
    size: 'M - 2 ft',
    sunlight: 'Indirect light',
    water: 'Weekly',
    featured: true,
  },
  {
    id: 6,
    name: 'Garden Lantern Pot',
    category: 'Plant Care',
    price: 59,
    oldPrice: 79,
    rating: 4.6,
    badge: 'Bundle',
    stock: 14,
    image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=900&q=80',
    description: 'Textured ceramic planter designed to elevate statement plants and corners.',
    size: '10 in',
    sunlight: 'N/A',
    water: 'N/A',
    featured: false,
  },
  {
    id: 7,
    name: 'Snake Plant',
    category: 'Air Purifying Plants',
    price: 129,
    oldPrice: 169,
    rating: 4.9,
    badge: 'Architectural',
    stock: 22,
    image: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?auto=format&fit=crop&w=900&q=80',
    description: 'Sculptural upright sword leaves with natural chartreuse margins that purify indoor air.',
    size: 'M - 2.5 ft',
    sunlight: 'Low to bright indirect',
    water: 'Every 14-21 days',
    featured: true,
  },
  {
    id: 8,
    name: 'Fiddle Leaf Fig',
    category: 'Indoor Plants',
    price: 269,
    oldPrice: 329,
    rating: 4.8,
    badge: 'Signature',
    stock: 11,
    image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80',
    description: 'Broad, violin-shaped emerald leaves perched on an elegant woody silhouette.',
    size: 'L - 4.5 ft',
    sunlight: 'Bright, filtered light',
    water: 'Every 7-10 days',
    featured: true,
  },
  {
    id: 9,
    name: 'Areca Palm',
    category: 'Air Purifying Plants',
    price: 219,
    oldPrice: 279,
    rating: 4.9,
    badge: 'Tropical',
    stock: 16,
    image: 'https://images.unsplash.com/photo-1598880940080-ff9a29891b85?auto=format&fit=crop&w=900&q=80',
    description: 'Feathery arching fronds that bring effortless resort tranquility and natural humidity.',
    size: 'L - 4 ft',
    sunlight: 'Bright, indirect light',
    water: 'Every 5-7 days',
    featured: true,
  },
]

export async function seedInitialData() {
  const productCount = await ProductModel.countDocuments()
  if (productCount === 0) {
    await ProductModel.insertMany(SEED_PRODUCTS)
    console.log('Seeded initial products into MongoDB Atlas.')
  }

  const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)
  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || ''
  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD to seed the admin.')
  }
  if (adminPassword && adminPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters.')
  }

  if (adminEmail) {
    if (!(await UserModel.exists({ email: adminEmail }))) {
      await UserModel.create({
        email: adminEmail,
        fullName: 'Store Administrator',
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: 'admin',
      })
      console.log('Seeded the configured admin user.')
    }
  } else if (!isProduction) {
    const adminExists = await UserModel.exists({ email: 'admin@aquacreaturesplants.com' })
    if (!adminExists) {
      await UserModel.create({
        email: 'admin@aquacreaturesplants.com',
        fullName: 'Store Administrator',
        passwordHash: await bcrypt.hash('Admin@1234', 10),
        role: 'admin',
      })
      console.log('Seeded demo admin user (admin@aquacreaturesplants.com).')
    }

    const customerExists = await UserModel.exists({ email: 'customer@aquacreaturesplants.com' })
    if (!customerExists) {
      await UserModel.create({
        email: 'customer@aquacreaturesplants.com',
        fullName: 'Botanical Guest',
        passwordHash: await bcrypt.hash('Customer@1234', 10),
        role: 'customer',
      })
      console.log('Seeded demo customer user (customer@aquacreaturesplants.com).')
    }
  }

  const couponCount = await CouponModel.countDocuments()
  if (couponCount === 0) {
    await CouponModel.create({
      code: 'WELCOME10',
      discountPct: 10,
      minOrder: 100,
      active: true,
    })
    console.log('Seeded WELCOME10 promo coupon.')
  }
}
