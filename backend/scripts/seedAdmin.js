import 'dotenv/config';
import connectDB from '../mongoClient.js';
import { Admin } from '../src/models/Admin.model.js';
import { normalizePhone } from '../src/utils/phone.js';
import mongoose from 'mongoose';

async function seedAdmin() {
  await connectDB();
  const phone = normalizePhone(process.env.ADMIN_PHONE || '+919999999999');
  const name = process.env.ADMIN_NAME || 'Platform Admin';
  const staffId = process.env.ADMIN_STAFF_ID || 'ADM-001';

  const existing = await Admin.findOne({ phone });
  if (existing) {
    console.log(`Admin already exists: ${existing.phone} (${existing._id})`);
  } else {
    const admin = await Admin.create({
      phone,
      name,
      staffId,
      role: 'ADMIN',
      permissions: ['manage_users', 'verify_doctors', 'view_reports'],
    });
    console.log(`Created Admin: ${admin.phone} (${admin._id})`);
  }

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err);
  process.exit(1);
});
