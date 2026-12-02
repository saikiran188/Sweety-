const express = require('express');
const readingController = require('../controllers/readingController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  readingPayloadSchema,
  uuidParamSchema,
  readingFilterQuerySchema,
} = require('../validators/readingValidator');

const router = express.Router();

router.use(authMiddleware);

router.post('/', validate(readingPayloadSchema), readingController.createReading);
router.get('/', validate(readingFilterQuerySchema, 'query'), readingController.getReadings);
router.get('/:id', validate(uuidParamSchema, 'params'), readingController.getReadingById);
router.put(
  '/:id',
  validate(uuidParamSchema, 'params'),
  validate(readingPayloadSchema),
  readingController.updateReading
);
router.delete('/:id', validate(uuidParamSchema, 'params'), readingController.deleteReading);

module.exports = router;
