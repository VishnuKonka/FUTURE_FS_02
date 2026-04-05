const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const activitySchema = new mongoose.Schema({
  action: { type: String, required: true },
  detail: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  company: { type: String, trim: true },
  source: {
    type: String,
    enum: ['Website', 'Referral', 'Social Media', 'Cold Outreach', 'Event', 'Other'],
    default: 'Other'
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'],
    default: 'New'
  },
  notes: [noteSchema],
  activity: [activitySchema],
  tags: [String],
  value: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);
