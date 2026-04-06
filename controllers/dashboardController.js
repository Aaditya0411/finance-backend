/**
 * Dashboard Analytics Controller
 * 
 * Uses MongoDB Aggregation Pipeline for efficient data processing.
 * Performs calculations on the database side rather than loading all data into memory.
 */
const FinancialRecord = require('../models/FinancialRecord');

// @desc    Get dashboard summary (totals, balance, recent transactions)
// @route   GET /api/dashboard/summary
// @access  All authenticated users
exports.getSummary = async (req, res, next) => {
  try {
    const matchStage = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    // Aggregation pipeline for totals
    const totals = await FinancialRecord.aggregate([
      // Stage 1: Match records by user (if not admin)
      { $match: matchStage },
      
      // Stage 2: Group and calculate sums by type
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Format totals (convert array to object)
    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0
    };

    totals.forEach(item => {
      if (item._id === 'income') summary.totalIncome = item.total;
      if (item._id === 'expense') summary.totalExpense = item.total;
    });
    
    summary.netBalance = summary.totalIncome - summary.totalExpense;

    // Get recent transactions (last 5)
    const recentTransactions = await FinancialRecord.find(matchStage)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('createdBy', 'name');

    res.status(200).json({
      success: true,
      data: {
        ...summary,
        recentTransactions
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category-wise breakdown
// @route   GET /api/dashboard/categories
// @access  Analyst, Admin
exports.getCategoryBreakdown = async (req, res, next) => {
  try {
    const matchStage = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    
    // Optional filter by type (income/expense)
    if (req.query.type) {
      matchStage.type = req.query.type;
    }

    const categories = await FinancialRecord.aggregate([
      { $match: matchStage },
      
      // Group by category and sum amounts
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
          type: { $first: '$type' } // Get the type (income/expense)
        }
      },
      
      // Sort by total amount descending
      { $sort: { totalAmount: -1 } },
      
      // Rename _id to category for cleaner response
      {
        $project: {
          category: '$_id',
          totalAmount: 1,
          count: 1,
          type: 1,
          _id: 0
        }
      }
    ]);

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly trend data
// @route   GET /api/dashboard/trends
// @access  Analyst, Admin
exports.getMonthlyTrends = async (req, res, next) => {
  try {
    const matchStage = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    
    // Default to last 6 months if no date range specified
    const months = parseInt(req.query.months) || 6;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);
    matchStage.date = { $gte: startDate };

    const trends = await FinancialRecord.aggregate([
      { $match: matchStage },
      
      // Extract year and month from date
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      
      // Sort by date
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      
      // Format the output
      {
        $project: {
          year: '$_id.year',
          month: '$_id.month',
          type: '$_id.type',
          total: 1,
          _id: 0
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: trends
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comprehensive dashboard stats
// @route   GET /api/dashboard/stats
// @access  Analyst, Admin
exports.getStats = async (req, res, next) => {
  try {
    const matchStage = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const stats = await FinancialRecord.aggregate([
      { $match: matchStage },
      
      // Multiple aggregations in single pipeline using $facet
      {
        $facet: {
          // Overall totals
          totals: [
            {
              $group: {
                _id: '$type',
                amount: { $sum: '$amount' }
              }
            }
          ],
          
          // Category breakdown for expenses only
          expenseCategories: [
            { $match: { type: 'expense' } },
            {
              $group: {
                _id: '$category',
                amount: { $sum: '$amount' }
              }
            },
            { $sort: { amount: -1 } },
            { $limit: 5 }
          ],
          
          // Monthly comparison
          monthly: [
            {
              $group: {
                _id: {
                  year: { $year: '$date' },
                  month: { $month: '$date' }
                },
                income: {
                  $sum: {
                    $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
                  }
                },
                expense: {
                  $sum: {
                    $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
                  }
                }
              }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 6 }
          ]
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    next(error);
  }
};