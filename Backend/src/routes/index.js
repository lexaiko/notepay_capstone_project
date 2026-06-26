const express = require('express');
const router  = express.Router();

const authRoutes        = require('./auth.routes');
const userRoutes        = require('./user.routes');
const receiptRoutes     = require('./receipt.routes');
const ocrRoutes         = require('./ocr.routes');
const transactionRoutes = require('./transaction.routes');
const incomeRoutes      = require('./income.routes');
const dashboardRoutes   = require('./dashboard.routes');
const categoryRoutes    = require('./category.routes');
const budgetRoutes      = require('./budget.routes');
const chatbotRoutes     = require('./chatbot.routes');

router.use('/auth',         authRoutes);
router.use('/user',         userRoutes);
router.use('/receipts',     receiptRoutes);
router.use('/ocr',          ocrRoutes);
router.use('/transactions', transactionRoutes);
router.use('/incomes',      incomeRoutes);
router.use('/dashboard',    dashboardRoutes);
router.use('/categories',   categoryRoutes);
router.use('/budgets',      budgetRoutes);
router.use('/chatbot',      chatbotRoutes);

module.exports = router;
