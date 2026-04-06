/**
 * Financial Records Controller
 * 
 * CRUD operations for financial records with ownership validation.
 * - Viewers: Can only read
 * - Analysts: Can read, create, update (own records only)
 * - Admins: Full access to all records
 */
const FinancialRecord = require('../models/FinancialRecord');

// Helper to build query based on user role
const buildQuery = (req) => {
  const query = {};
  
  // Admins can see all records, others only their own
  if (req.user.role !== 'admin') {
    query.createdBy = req.user.id;
  }
  
  return query;
};

// @desc    Create new financial record
// @route   POST /api/finance
// @access  Analyst, Admin
exports.createRecord = async (req, res, next) => {
  try {
    // Add user ID to record
    req.body.createdBy = req.user.id;
    
    const record = await FinancialRecord.create(req.body);
    
    // Populate user details in response
    await record.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Financial record created successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all records with filtering
// @route   GET /api/finance
// @access  All authenticated users
exports.getRecords = async (req, res, next) => {
  try {
    const query = buildQuery(req);
    
    // Filter by type (income/expense)
    if (req.query.type) {
      query.type = req.query.type;
    }
    
    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    // Date range filtering
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) query.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate) query.date.$lte = new Date(req.query.endDate);
    }
    
    // Search in notes (case-insensitive)
    if (req.query.search) {
      query.notes = { $regex: req.query.search, $options: 'i' };
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const records = await FinancialRecord.find(query)
      .populate('createdBy', 'name email role')
      .sort({ date: -1 }) // Newest first
      .skip(startIndex)
      .limit(limit);

    const total = await FinancialRecord.countDocuments(query);

    res.status(200).json({
      success: true,
      count: records.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: records
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single record
// @route   GET /api/finance/:id
// @access  All authenticated users (own records or admin)
exports.getRecord = async (req, res, next) => {
  try {
    const query = { _id: req.params.id };
    
    // Non-admins can only access their own records
    if (req.user.role !== 'admin') {
      query.createdBy = req.user.id;
    }

    const record = await FinancialRecord.findOne(query)
      .populate('createdBy', 'name email');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found or access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update record
// @route   PUT /api/finance/:id
// @access  Analyst (own), Admin (any)
exports.updateRecord = async (req, res, next) => {
  try {
    let record = await FinancialRecord.findById(req.params.id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Check ownership or admin privilege
    if (req.user.role !== 'admin' && record.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this record'
      });
    }

    record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Record updated successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete record
// @route   DELETE /api/finance/:id
// @access  Admin only
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Only admin can delete (analysts can only update)
    await record.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Record deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};