// Creates an admin (responder) account and sample data. Run: npm run seed
const connectDB = require('../config/db');
const User = require('../models/User');
const Issue = require('../models/Issue');
const Alert = require('../models/Alert');

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany({}), Issue.deleteMany({}), Alert.deleteMany({})]);

  const admin = await User.create({ name: 'Response Admin', email: 'admin@civicconnect.test', password: 'Admin1234', role: 'admin' });
  const citizen = await User.create({ name: 'Priya Citizen', email: 'user@civicconnect.test', password: 'User12345' });

  await Issue.create([
    { title: 'Flooded main road near bus stand', description: 'Knee-deep water on the main road, vehicles are stalling.', category: 'flood', severity: 'high', location: { address: 'Velachery Main Rd', city: 'Chennai', lat: 12.9755, lng: 80.2207 }, reporter: citizen._id },
    { title: 'Large pothole on 2nd Avenue', description: 'Deep pothole near the signal, two-wheelers are at risk.', category: 'pothole', severity: 'medium', location: { address: '2nd Avenue, Anna Nagar', city: 'Chennai', lat: 13.085, lng: 80.2101 }, reporter: citizen._id },
    { title: 'Tree fallen across the lane', description: 'A fallen tree is blocking the lane after last night\'s wind.', category: 'fallen_tree', severity: 'low', location: { address: 'South Usman Rd, T. Nagar', city: 'Chennai', lat: 13.0418, lng: 80.2341 }, reporter: citizen._id, status: 'in_progress' },
  ]);

  await Alert.create({ title: 'Heavy rainfall expected', message: 'Heavy rainfall expected in Tamil Nadu for the next 24 hours. Stay alert and follow safety guidelines.', severity: 'critical', region: 'Tamil Nadu', createdBy: admin._id });

  console.log('Seeded. Admin: admin@civicconnect.test / Admin1234 | User: user@civicconnect.test / User12345');
  process.exit(0);
})();
