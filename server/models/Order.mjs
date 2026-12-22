import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: String,
      email: String,
      phone: String,
      city: String,
      address: String,
      instructions: String,
    },
    items: [
      {
        productId: Number,
        name: String,
        price: Number,
        quantity: Number,
      },
    ],
    subtotal: Number,
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: '' },
    shipping: Number,
    tax: Number,
    total: Number,
    status: {
      type: String,
      enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'failed', 'refunded', 'cancelled'],
      default: 'paid',
    },
  },
  { timestamps: true },
)

export const OrderModel = mongoose.model('Order', orderSchema)
