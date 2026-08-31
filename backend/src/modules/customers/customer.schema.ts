import { z } from "zod";

const customerFields = {
  displayName: z.string().min(1, "Display name is required."),
  legalName: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().email().optional(),
  active: z.boolean().optional(),
  currencyCode: z.string().optional(),
  // .nullable() alongside .optional(): a well-behaved REST client can send
  // either an absent field OR an explicit `null` to mean "no project" --
  // rejecting the latter (as this did before) breaks any consumer that
  // isn't this exact frontend's undefined-omits-the-key JSON.stringify
  // behavior. Same reasoning for priceListId/taxRateId below.
  projectId: z.string().nullable().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  other: z.string().optional(),
  country: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postcode: z.string().optional(),
  priceListId: z.string().nullable().optional(),
  notes: z.string().optional(),
  taxTreatment: z.enum(["TAXABLE", "TAX_EXEMPT"]).optional(),
  taxRateId: z.string().nullable().optional(),
  taxRegistrationNo: z.string().optional(),
  language: z.string().optional(),
};

export const createCustomerSchema = z.object(customerFields);
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

export const updateCustomerSchema = z.object(customerFields).partial();
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

export const listCustomersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(25),
  search: z.string().optional(),
  projectId: z.string().optional(),
  active: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;
