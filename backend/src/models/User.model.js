import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    phone: { type: String, unique: true, required: true },
    name: String,
    gender: String,
    dob: Date,
    email: { type: String, trim: true },
    role: { type: String, enum: ['PATIENT', 'DOCTOR', 'ADMIN'], required: true },
    active: { type: Boolean, default: true },
  },
  { discriminatorKey: 'role', timestamps: true }
);

// Only enforce email uniqueness when email is a non-empty string (avoids dup key on null)
userSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { email: { $type: 'string' } },
  }
);

userSchema.pre('save', function (next) {
  if (this.email === null || this.email === '') {
    this.email = undefined;
  }
  next();
});

export const User = mongoose.model('User', userSchema);
