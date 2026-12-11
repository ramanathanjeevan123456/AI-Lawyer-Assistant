import mongoose, { Schema, Document } from 'mongoose';
import { RoleKey, SupportedLanguage } from '@veritax/shared-contracts';

export interface IUser extends Document {
  tenantId: string;
  email: string;
  passwordHash: string;
  fullName: string;
  roleKey: RoleKey;
  status: 'active' | 'suspended' | 'pending_verification';
  preferredLanguage: SupportedLanguage;
  mfaEnabled: boolean;
  consentAcceptedAt?: Date;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    tenantId: { type: String, required: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    roleKey: {
      type: String,
      enum: ['citizen', 'lawyer', 'police', 'admin'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'pending_verification'],
      default: 'active',
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'ta', 'hi'],
      default: 'en',
    },
    mfaEnabled: { type: Boolean, default: false },
    consentAcceptedAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ tenantId: 1, roleKey: 1, status: 1 });

export const UserModel = mongoose.model<IUser>('User', userSchema);
