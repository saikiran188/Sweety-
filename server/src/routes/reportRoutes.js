const express = require('express');
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { reportQuerySchema } = require('../validators/readingValidator');

const router = express.Router();

router.use(authMiddleware);

router.get('/daily', validate(reportQuerySchema, 'query'), reportController.getDailyReport);
router.get(
  '/month-to-date',
  validate(reportQuerySchema, 'query'),
  reportController.getMonthToDateReport
);
router.get(
  '/monthly',
  validate(reportQuerySchema, 'query'),
  reportController.getPreviousMonthReport
);
router.get('/trend', validate(reportQuerySchema, 'query'), reportController.getDailyTrend);

module.exports = router;
