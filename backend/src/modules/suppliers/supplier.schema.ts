import { z } from "zod";

const supplierFields = {
  displayName: z.string().min(1, "Display name is required."),
  fullName: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().email().optional(),
  active: z.boolean().optional(),
  currencyCode: z.string().optional(),
  // .nullable() alongside .optional() -- see the matching comment in
  // customer.schema.ts for why an explicit `null` must be accepted too.
  projectId: z.string().nullable().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  businessId: z.string().optional(),
  website: z.string().optional(),
  other: z.string().optional(),
  country: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postcode: z.string().optional(),
  notes: z.string().optional(),
  taxTreatment: z.enum(["TAXABLE", "TAX_EXEMPT"]).optional(),
  taxRateId: z.string().nullable().optional(),
  taxRegistrationNo: z.string().optional(),
  language: z.string().optional(),
};

export const createSupplierSchema = z.object(supplierFields);
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;

export const updateSupplierSchema = z.object(supplierFields).partial();
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;

export const listSuppliersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(25),
  search: z.string().optional(),
  projectId: z.string().optional(),
  active: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});
export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;
