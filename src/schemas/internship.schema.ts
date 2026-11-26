import { z } from "zod";

export const InternshipOpportunityQuerySchema = z.object({
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  search: z.string().optional(),
  field: z.string().optional(),
  location: z.string().optional(),
});

export const CreateInternshipApplicationSchema = z.object({
  opportunityId: z.string().min(1, "Opportunity ID is required"),
  details: z.record(z.any()).optional(),
});

export const UpdateInternshipApplicationSchema = z.object({
  details: z.record(z.any()).optional(),
  status: z.enum(["PENDING", "DRAFT", "WITHDRAWN"]).optional(),
});

export const InternshipSTKPushSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number is required").max(15, "Phone number too long"),
  amount: z.number().positive("Amount must be positive"),
  applicationId: z.string().optional(),
});

export const InternshipPaymentCallbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      checkoutRequestId: z.string(),
      resultCode: z.number(),
      resultDesc: z.string(),
      callbackMetadata: z.array(z.object({ name: z.string(), value: z.union([z.string(), z.number(), z.null()]) })).optional(),
    }),
  }),
});
