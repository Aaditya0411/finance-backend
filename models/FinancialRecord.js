/**
 * Financial Record Model
 * 
 * Stores all financial transactions with:
 * - Amount and type (income/expense)
 * - Categorization
 * - Ownership reference (createdBy)
 * - Timestamps for auditing
 */
const mongoose = require('mongoose');

const financialRecordSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: [true, 'Please provide an amount'],
    min: [0, 'Amount cannot be negative']
  },
  type: {
    type: String,
    enum: {
      values: ['income', 'expense'],
      message: 'Type must be income or expense'
    },
    required: [true, 'Please specify transaction type']
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    trim: true,
    // Common categories, but flexible for custom ones
    enum: {
      values: [
        'salary', 'freelance', 'investment', 'rent', 'utilities', 
        'groceries', 'transportation', 'entertainment', 'healthcare', 
        'education', 'shopping', 'food', 'travel', 'insurance', 'other'
      ],
      message: 'Please select a valid category'
    }
  },
  date: {
    type: Date,
    required: [true, 'Please provide a date'],
    default: Date.now
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to User model (creates relationship)
    required: true,
    index: true // Index for faster queries by user
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Compound index for efficient querying by user and date
financialRecordSchema.index({ createdBy: 1, date: -1 });

module.exports = mongoose.model('FinancialRecord', financialRecordSchema);