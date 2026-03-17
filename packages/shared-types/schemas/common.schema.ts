import { z } from 'zod';

export const baseDateSchema = z
  .string()
  .refine((val) => !isNaN(Date.parse(val)), {
    message: 'Please enter a valid date',
  })
  .refine((val) => new Date(val) >= new Date('1900-01-01'), {
    message: 'Date must be on or after 01-01-1900',
  });

export const pastDateSchema = baseDateSchema.refine((val) => new Date(val) <= new Date(), {
  message: 'Date cannot be in the future',
});

export const futureDateSchema = baseDateSchema.refine((val) => new Date(val) >= new Date(), {
  message: 'Date must be in the future',
});

export const optionalPositiveNumber = () =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null) return undefined;
      return val;
    },
    z.coerce
      .number({
        invalid_type_error: 'Must be a number',
      })
      .positive('Must be greater than 0')
      .optional()
  ) as z.ZodType<number | undefined>;
