import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountPct: { type: Number, required: true, min: 1, max: 90 },
    minOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true },
)

export const CouponModel = mongoose.model('Coupon', couponSchema)
