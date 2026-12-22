import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number, default: 0 },
    rating: { type: Number, default: 4.8 },
    badge: { type: String, default: '' },
    stock: { type: Number, default: 10 },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    size: { type: String, default: '' },
    sunlight: { type: String, default: '' },
    water: { type: String, default: '' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const ProductModel = mongoose.model('Product', productSchema)
