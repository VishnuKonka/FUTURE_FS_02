require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Lead = require('../models/Lead');

const SAMPLE_LEADS = [
  { name: 'Alice Johnson', email: 'alice@techcorp.com', phone: '+14155551234', company: 'TechCorp', source: 'Website', status: 'New', value: 5000 },
  { name: 'Bob Martinez', email: 'bob@designstudio.io', phone: '+14155555678', company: 'Design Studio', source: 'Referral', status: 'Contacted', value: 12000 },
  { name: 'Carol White', email: 'carol@startup.co', phone: '+14155559012', company: 'StartupCo', source: 'Social Media', status: 'Qualified', value: 8500 },
  { name: 'David Chen', email: 'david@enterprise.com', phone: '+14155553456', company: 'Enterprise Inc', source: 'Cold Outreach', status: 'Converted', value: 25000 },
  { name: 'Eva Brown', email: 'eva@consulting.net', phone: '+14155557890', company: 'Brown Consulting', source: 'Event', status: 'New', value: 3200 },
  { name: 'Frank Lee', email: 'frank@agency.com', phone: '+14155552345', company: 'Lee Agency', source: 'Website', status: 'Lost', value: 0 },
  { name: 'Grace Kim', email: 'grace@mediagroup.com', phone: '+14155556789', company: 'Media Group', source: 'Referral', status: 'Contacted', value: 7800 },
  { name: 'Henry Park', email: 'henry@solutions.io', phone: '+14155550123', company: 'Park Solutions', source: 'Social Media', status: 'Qualified', value: 15000 },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Create admin
    await User.deleteMany({});
    await User.create({ email: 'admin@crm.com', password: 'admin123' });
    console.log('✓ Admin user created: admin@crm.com / admin123');

    // Create sample leads
    await Lead.deleteMany({});
    for (const lead of SAMPLE_LEADS) {
      await Lead.create({
        ...lead,
        notes: [{ content: `Initial contact made. Following up with ${lead.name}.` }],
        activity: [
          { action: 'Lead created', detail: `Source: ${lead.source}` },
          ...(lead.status !== 'New' ? [{ action: 'Status changed', detail: `New → ${lead.status}` }] : [])
        ]
      });
    }
    console.log(`✓ ${SAMPLE_LEADS.length} sample leads created`);

    console.log('\n✅ Seed complete! You can now log in at http://localhost:5173');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
