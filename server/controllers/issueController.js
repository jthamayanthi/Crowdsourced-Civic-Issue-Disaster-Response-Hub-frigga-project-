const Issue = require('../models/Issue');
const { ApiError, asyncHandler } = require('../utils');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isOwnerOrAdmin = (user, issue) =>
  user.role === 'admin' || String(issue.reporter._id || issue.reporter) === String(user._id);

const present = (issue, viewer) => {
  const obj = issue.toObject();
  obj.upvoteCount = obj.upvotes.length;
  obj.hasUpvoted = viewer ? obj.upvotes.some((id) => id.equals(viewer._id)) : false;
  delete obj.upvotes;
  return obj;
};

// GET /api/issues?q=&category=&severity=&status=&city=&mine=true&sort=newest|oldest|popular&page=&limit=
exports.listIssues = asyncHandler(async (req, res) => {
  const { q, category, severity, status, city, mine, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);

  const filter = {};
  if (category) filter.category = category;
  if (severity) filter.severity = severity;
  if (status) filter.status = status;
  if (city) filter['location.city'] = new RegExp(`^${escapeRegex(city)}$`, 'i');
  if (mine === 'true' && req.user) filter.reporter = req.user._id;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { 'location.address': rx }];
  }

  const [items, total] = await Promise.all([
    Issue.find(filter)
      .populate('reporter', 'name')
      .sort(sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Issue.countDocuments(filter),
  ]);

  let data = items.map((i) => present(i, req.user));
  if (sort === 'popular') data = data.sort((a, b) => b.upvoteCount - a.upvoteCount);

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

exports.getIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id).populate('reporter', 'name');
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ success: true, data: present(issue, req.user) });
});

exports.createIssue = asyncHandler(async (req, res) => {
  const { title, description, category, severity, location } = req.body;
  const issue = await Issue.create({ title, description, category, severity, location, reporter: req.user._id });
  await issue.populate('reporter', 'name');
  res.status(201).json({ success: true, data: present(issue, req.user) });
});

exports.updateIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id).populate('reporter', 'name');
  if (!issue) throw new ApiError(404, 'Issue not found');
  if (!isOwnerOrAdmin(req.user, issue)) throw new ApiError(403, 'You can only edit your own reports');

  const editable = ['title', 'description', 'category', 'severity', 'location'];
  editable.forEach((f) => {
    if (req.body[f] !== undefined) issue[f] = req.body[f];
  });
  // Only admins (responders) may change the response status
  if (req.body.status !== undefined) {
    if (req.user.role !== 'admin') throw new ApiError(403, 'Only responders can change the status');
    issue.status = req.body.status;
  }
  await issue.save();
  res.json({ success: true, data: present(issue, req.user) });
});

exports.deleteIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) throw new ApiError(404, 'Issue not found');
  if (!isOwnerOrAdmin(req.user, issue)) throw new ApiError(403, 'You can only delete your own reports');
  await issue.deleteOne();
  res.json({ success: true, message: 'Issue deleted' });
});

exports.toggleUpvote = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id).populate('reporter', 'name');
  if (!issue) throw new ApiError(404, 'Issue not found');
  const already = issue.upvotes.some((id) => id.equals(req.user._id));
  if (already) issue.upvotes.pull(req.user._id);
  else issue.upvotes.push(req.user._id);
  await issue.save();
  res.json({ success: true, data: present(issue, req.user) });
});

exports.stats = asyncHandler(async (_req, res) => {
  const [byStatus, bySeverity] = await Promise.all([
    Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Issue.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
  ]);
  const toMap = (rows) => rows.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});
  res.json({ success: true, data: { byStatus: toMap(byStatus), bySeverity: toMap(bySeverity) } });
});
