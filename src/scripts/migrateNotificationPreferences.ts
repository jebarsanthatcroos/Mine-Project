// scripts/migrateNotificationPreferences.ts
import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables
dotenv.config({ path: resolve(process.cwd(), '.env.local') });

const defaultPreferences = {
  emailNotifications: true,
  pushNotifications: true,
  inAppNotifications: true,
  appointmentReminders: true,
  messageAlerts: true,
  systemUpdates: true,
  marketingEmails: false,
};

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  if (mongoose.connection.readyState >= 1) {
    return;
  }

  await mongoose.connect(mongoUri);
  console.log('✅ Connected to MongoDB');
}

async function migrateNotificationPreferences() {
  try {
    console.log('🚀 Starting migration...');
    console.log('Connecting to database...');

    await connectDB();

    const User = mongoose.model('User');

    console.log('Finding users without notification preferences...');
    const usersWithoutPrefs = await User.find({
      $or: [
        { notificationPreferences: { $exists: false } },
        { notificationPreferences: null },
      ],
    });

    console.log(`📊 Found ${usersWithoutPrefs.length} users to update`);

    if (usersWithoutPrefs.length === 0) {
      console.log('✨ All users already have notification preferences!');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Update users
    const result = await User.updateMany(
      {
        $or: [
          { notificationPreferences: { $exists: false } },
          { notificationPreferences: null },
        ],
      },
      {
        $set: { notificationPreferences: defaultPreferences },
      }
    );

    console.log(`Successfully updated ${result.modifiedCount} users`);
    console.log(' Migration complete!');

    await mongoose.connection.close();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

// Run the migration
migrateNotificationPreferences();
