import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Migrate legacy non-partial email_1 index if present so users without email don't collide on null
    try {
      const usersCol = mongoose.connection.db.collection('users');
      const indexes = await usersCol.indexes();
      const legacyEmailIdx = indexes.find(
        (idx) => idx.name === 'email_1' && !idx.partialFilterExpression
      );
      if (legacyEmailIdx) {
        await usersCol.dropIndex('email_1');
        await usersCol.updateMany({ email: null }, { $unset: { email: '' } });
        await usersCol.updateMany({ email: '' }, { $unset: { email: '' } });
        if (mongoose.models.User) {
          await mongoose.models.User.syncIndexes();
        }
        console.log('Migrated legacy users.email_1 index to partial unique index');
      }
    } catch {
      // Collection may not exist yet on first run; ignore
    }
  } catch (err) {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  }
};

export default connectDB;
