const readingService = require('../services/readingService');
const { sendSuccess } = require('../utils/response');

async function createReading(req, res, next) {
  try {
    const reading = await readingService.createReading(req.user.id, req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Reading created successfully.',
      data: { reading },
    });
  } catch (err) {
    return next(err);
  }
}

async function getReadings(req, res, next) {
  try {
    const result = await readingService.getReadings(req.user.id, req.query);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Readings retrieved successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function getReadingById(req, res, next) {
  try {
    const reading = await readingService.getReadingById(req.user.id, req.params.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Reading retrieved successfully.',
      data: { reading },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateReading(req, res, next) {
  try {
    const reading = await readingService.updateReading(
      req.user.id,
      req.params.id,
      req.body
    );
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Reading updated successfully.',
      data: { reading },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteReading(req, res, next) {
  try {
    const deleted = await readingService.deleteReading(req.user.id, req.params.id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Reading deleted successfully.',
      data: deleted,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
};
