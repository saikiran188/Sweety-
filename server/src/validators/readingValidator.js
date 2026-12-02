const { z } = require('zod');
const {
  TIME_SLOTS,
  MIN_GLUCOSE_VALUE,
  MAX_GLUCOSE_VALUE,
} = require('../utils/constants');
const { isValidDateString, isFutureDate } = require('../utils/dateUtils');

const glucoseValueSchema = z.preprocess(
  (val) => {
    if (val === undefined || val === null || (typeof val === 'string' && val.trim() === '')) {
      return undefined;
    }
    if (typeof val === 'boolean') {
      return NaN;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
        return NaN;
      }
      return Number(trimmed);
    }
    return val;
  },
  z
    .number({
      required_error: 'Please enter a glucose value.',
      invalid_type_error: 'Value must be between 40 and 600 mg/dl.',
    })
    .refine(
      (num) => Number.isInteger(num) && num >= MIN_GLUCOSE_VALUE && num <= MAX_GLUCOSE_VALUE,
      { message: 'Value must be between 40 and 600 mg/dl.' }
    )
);

const readingDateSchema = z
  .string({ required_error: 'Please select a reading date.' })
  .trim()
  .refine((val) => isValidDateString(val), {
    message: 'Please enter a valid reading date (YYYY-MM-DD).',
  })
  .refine((val) => !isFutureDate(val), {
    message: 'Date cannot be in the future.',
  });

const readingPayloadSchema = z.object({
  reading_date: readingDateSchema,
  time_slot: z.enum(TIME_SLOTS, {
    errorMap: () => ({ message: 'Please select a valid time slot.' }),
  }),
  glucose_value: glucoseValueSchema,
});

const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid reading ID format.'),
});

const readingFilterQuerySchema = z
  .object({
    date: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || isValidDateString(val), {
        message: 'Invalid date filter (expected YYYY-MM-DD).',
      }),
    startDate: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || isValidDateString(val), {
        message: 'Invalid startDate filter (expected YYYY-MM-DD).',
      }),
    endDate: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || isValidDateString(val), {
        message: 'Invalid endDate filter (expected YYYY-MM-DD).',
      }),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  })
  .refine(
    (data) => !(data.startDate && data.endDate && data.startDate > data.endDate),
    { message: 'startDate cannot be after endDate.' }
  );

const reportQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidDateString(val), {
      message: 'Please enter a valid date (YYYY-MM-DD).',
    }),
});

module.exports = {
  readingPayloadSchema,
  uuidParamSchema,
  readingFilterQuerySchema,
  reportQuerySchema,
};
