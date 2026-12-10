const { z } = require('zod');
const { sanitizeText } = require('../utils/sanitize');

const CATEGORIES = ['General', 'Events', 'Academic', 'Technical', 'Important'];
const EDITABLE_STATUSES = ['Draft', 'Scheduled', 'Published'];
const ALL_STATUSES = ['Draft', 'Scheduled', 'Published', 'Archived'];

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return false;
  return true;
}

const baseAnnouncementSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .transform((val) => sanitizeText(val))
    .refine((val) => val.length > 0, { message: 'Title is required' })
    .refine((val) => val.length >= 3, {
      message: 'Title must be at least 3 characters',
    })
    .refine((val) => val.length <= 150, {
      message: 'Title must not exceed 150 characters',
    }),
  description: z
    .string({ required_error: 'Description is required' })
    .transform((val) => sanitizeText(val))
    .refine((val) => val.length > 0, { message: 'Description is required' })
    .refine((val) => val.length >= 10, {
      message: 'Description must be at least 10 characters',
    })
    .refine((val) => val.length <= 5000, {
      message: 'Description must not exceed 5000 characters',
    }),
  category: z.enum(CATEGORIES, {
    errorMap: () => ({
      message: `Category must be one of: ${CATEGORIES.join(', ')}`,
    }),
  }),
  status: z
    .enum(EDITABLE_STATUSES, {
      errorMap: () => ({
        message: `Status must be one of: ${EDITABLE_STATUSES.join(', ')}`,
      }),
    })
    .default('Draft'),
  publish_date: z
    .string({ required_error: 'Publication date is required' })
    .refine(isValidIsoDate, { message: 'Publication date must be a valid ISO 8601 date' })
    .transform((val) => new Date(val).toISOString()),
  expiry_date: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === undefined || val === null || val === '') return null;
      return val;
    })
    .refine((val) => val === null || isValidIsoDate(val), {
      message: 'Expiry date must be a valid ISO 8601 date',
    })
    .transform((val) => (val === null ? null : new Date(val).toISOString())),
});

function validateLifecycleDates(data, ctx) {
  const pubTime = Date.parse(data.publish_date);
  if (data.expiry_date) {
    const expTime = Date.parse(data.expiry_date);
    if (expTime <= pubTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expiry_date'],
        message: 'Expiry date must be after the publication date',
      });
    }
  }

  // Allow a 2-minute tolerance for "Publish Immediately" clock drift
  const graceNow = Date.now() + 2 * 60 * 1000;
  if (data.status === 'Published' && pubTime > graceNow) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['publish_date'],
      message:
        'Published announcements cannot have a future publication date. Use Scheduled status instead.',
    });
  }
}

const createAnnouncementSchema = baseAnnouncementSchema.superRefine(
  validateLifecycleDates
);

const updateAnnouncementSchema = baseAnnouncementSchema.superRefine(
  validateLifecycleDates
);

const publishAnnouncementSchema = z
  .object({
    publish_date: z
      .string()
      .refine(isValidIsoDate, { message: 'Publication date must be a valid ISO 8601 date' })
      .transform((val) => new Date(val).toISOString())
      .optional(),
  })
  .optional();

module.exports = {
  CATEGORIES,
  EDITABLE_STATUSES,
  ALL_STATUSES,
  createAnnouncementSchema,
  updateAnnouncementSchema,
  publishAnnouncementSchema,
};
