/**
 * Business Logic Service Layer
 * 
 * Contains complex business operations that don't belong in controllers.
 * Separates business logic from HTTP handling.
 */
const FinancialRecord = require('../models/FinancialRecord');

class FinanceService {
  /**
   * Calculate net balance for a specific user
   */
  async calculateBalance(userId, isAdmin = false) {
    const matchStage = isAdmin ? {} : { createdBy: userId };
    
    const result = await FinancialRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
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
      }
    ]);

    if (result.length === 0) return { income: 0, expense: 0, balance: 0 };

    const { income, expense } = result[0];
    return {
      income,
      expense,
      balance: income - expense
    };
  }

  /**
   * Validate if user can modify record
   */
  async canModifyRecord(recordId, userId, userRole) {
    if (userRole === 'admin') return true;
    
    const record = await FinancialRecord.findById(recordId);
    if (!record) throw new Error('Record not found');
    
    return record.createdBy.toString() === userId;
  }
}

module.exports = new FinanceService();