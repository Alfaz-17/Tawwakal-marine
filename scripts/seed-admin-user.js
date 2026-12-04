const fs = require('fs');
const path = require('path');
const dns = require('dns');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (_) {}

const envPath = path.join(__dirname, '..', '.env');
const env = fs.readFileSync(envPath, 'utf8');
const dbUri = env.match(/DB_URI=(.*)/)[1].trim();

async function upsertAdminUser(usersCollection, { name, email, plainPassword }) {
  const hashedPassword = await bcrypt.hash(plainPassword, 10);
  const existingUser = await usersCollection.findOne({ email });

  if (existingUser) {
    await usersCollection.updateOne(
      { email },
      { $set: { password: hashedPassword, name, updatedAt: new Date() } }
    );
    console.log('Updated existing admin user:', email);
  } else {
    await usersCollection.insertOne({
      name,
      email,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    console.log('Created new admin user:', email);
  }

  const verifiedUser = await usersCollection.findOne({ email });
  const isMatch = await bcrypt.compare(plainPassword, verifiedUser.password);
  console.log(`Password verification test (${email}):`, isMatch ? 'SUCCESS ✔' : 'FAILED ✖');
  if (!isMatch) {
    throw new Error(`Password verification failed for ${email}`);
  }
}

async function seedAdmin() {
  await mongoose.connect(dbUri);
  console.log('Connected to MongoDB');

  const adminUsers = [
    {
      name: 'Tawwakal Sales Admin',
      email: 'sales@tawwakalautomation.com',
      plainPassword: 'Tawwakal@123'
    },
    {
      name: 'Tawwakal Admin',
      email: 'tawwakalautomation@gmail.com',
      plainPassword: 'Tawwakal@123'
    }
  ];

  const usersCollection = mongoose.connection.db.collection('users');

  for (const adminUser of adminUsers) {
    await upsertAdminUser(usersCollection, adminUser);
  }

  const allUsers = await usersCollection.find({}).toArray();
  console.log('Current Admin Users:', allUsers.map(u => ({ email: u.email, name: u.name })));

  await mongoose.disconnect();
  process.exit(0);
}

seedAdmin().catch(err => {
  console.error('Error seeding admin:', err);
  process.exit(1);
});

