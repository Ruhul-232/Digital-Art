import mongoose from 'mongoose';

const PaymentMethodSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  type: { type: String, enum: ['card', 'upi', 'netbanking', 'wallet'], required: true },
  provider: { type: String, required: true },
  last4: { type: String },
  maskedNumber: { type: String },
  expiryMonth: { type: Number },
  expiryYear: { type: Number },
  upiId: { type: String },
  bankCode: { type: String },
  walletId: { type: String },
  nickname: { type: String },
  isDefault: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: true },
  emiEligible: { type: Boolean },
  token: { type: String },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true },
}, {
  timestamps: true,
});

export default mongoose.models.PaymentMethod || mongoose.model('PaymentMethod', PaymentMethodSchema);
