const reportService = require('../services/reportService');
const { sendSuccess } = require('../utils/response');

async function getDailyReport(req, res, next) {
  try {
    const report = await reportService.getDailyReport(req.user.id, req.query.date);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Daily report generated successfully.',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMonthToDateReport(req, res, next) {
  try {
    const report = await reportService.getMonthToDateReport(req.user.id, req.query.date);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Month-to-date report generated successfully.',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

async function getPreviousMonthReport(req, res, next) {
  try {
    const report = await reportService.getPreviousMonthReport(req.user.id, req.query.date);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Previous-month report generated successfully.',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

async function getDailyTrend(req, res, next) {
  try {
    const trend = await reportService.getDailyTrend(req.user.id, req.query.date);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Glucose trend retrieved successfully.',
      data: trend,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
  getDailyTrend,
};
