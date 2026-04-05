const Lead = require('../models/Lead');

exports.getLeads = async (req, res) => {
  try {
    const { search, status, source, page = 1, limit = 50 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }
    if (status && status !== 'All') query.status = status;
    if (source && source !== 'All') query.source = source;

    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, leads, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createLead = async (req, res) => {
  try {
    const lead = await Lead.create({
      ...req.body,
      activity: [{ action: 'Lead created', detail: `Source: ${req.body.source || 'Other'}` }]
    });
    res.status(201).json({ success: true, lead });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Email already exists' });
    res.status(500).json({ message: error.message });
  }
};

exports.updateLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    const { notes, activity, ...updateData } = req.body;
    const activityLog = [];

    if (updateData.status && updateData.status !== lead.status) {
      activityLog.push({ action: 'Status changed', detail: `${lead.status} → ${updateData.status}` });
    }

    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      {
        ...updateData,
        ...(activityLog.length > 0 && { $push: { activity: { $each: activityLog } } })
      },
      { new: true, runValidators: true }
    );

    res.json({ success: true, lead: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ success: true, message: 'Lead deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addNote = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Note content required' });

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          notes: { content, createdAt: new Date() },
          activity: { action: 'Note added', detail: content.substring(0, 60) }
        }
      },
      { new: true }
    );

    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [total, byStatus, bySource, recent] = await Promise.all([
      Lead.countDocuments(),
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }]),
      Lead.find().sort({ createdAt: -1 }).limit(5).select('name email status createdAt source')
    ]);

    const statusMap = {};
    byStatus.forEach(s => { statusMap[s._id] = s.count; });

    res.json({
      success: true,
      stats: {
        total,
        new: statusMap['New'] || 0,
        contacted: statusMap['Contacted'] || 0,
        qualified: statusMap['Qualified'] || 0,
        converted: statusMap['Converted'] || 0,
        lost: statusMap['Lost'] || 0
      },
      byStatus,
      bySource,
      recent
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
