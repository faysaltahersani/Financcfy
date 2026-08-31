import { NextResponse, type NextRequest } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { parseJsonBody } from "@/lib/validate";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// Every field optional -- Settings is a true singleton the app edits one
// section at a time (Notifications, Business, Contacts, ...), never the
// whole object at once. See prisma/schema.prisma's Settings model for the
// full field list this mirrors.
const updateSettingsSchema = z
  .object({
    tableRows: z.number().int().positive(),
    numberingSystem: z.enum(["INTERNATIONAL", "INDIAN"]),
    decimalPlaces: z.number().int().min(0).max(4),
    roundingType: z.enum(["HALF_CEIL", "HALF_FLOOR", "HALF_UP", "HALF_DOWN"]),
    dateFormat: z.string(),
    editDeletionPeriod: z.number().int().min(0),
    voucherRule: z.enum(["WARNING", "AUTO_ASSIGN"]),
    allowNegativeBalance: z.boolean(),
    lowBalanceWarning: z.number(),
    notifyNewInvoice: z.boolean(),
    notifyPaymentReceived: z.boolean(),
    notifyLowBalance: z.boolean(),
    notifyOverdueInvoice: z.boolean(),
    notifyNewBill: z.boolean(),
    notifyBillDue: z.boolean(),
    notifyMemberJoined: z.boolean(),
    notifyViaSms: z.boolean(),
    businessName: z.string(),
    businessIndustry: z.string(),
    businessAddress: z.string().optional(),
    businessPhone: z.string(),
    businessEmail: z.string(),
    businessTaxId: z.string(),
    fiscalYearStart: z.enum(["JANUARY", "APRIL", "JULY", "OCTOBER"]),
    contactAutoNumber: z.boolean(),
    contactNumberPrefix: z.string(),
    contactRequireEmail: z.boolean(),
    contactDefaultCurrency: z.string(),
    emailFromName: z.string(),
    emailReplyTo: z.string(),
    emailAutoSendInvoice: z.boolean(),
    emailFooter: z.string().optional(),
    smsSenderId: z.string(),
    smsAutoSendReminders: z.boolean(),
    smsAutoSendReceipts: z.boolean(),
    docShowLogo: z.boolean(),
    docPrimaryColor: z.string(),
    docInvoicePrefix: z.string(),
    docNextInvoiceNo: z.number().int().positive(),
    docFooterNote: z.string().optional(),
    baseCurrency: z.string(),
  })
  .partial();

/**
 * @openapi
 * /api/settings:
 *   get:
 *     summary: Get the business settings singleton
 *     tags: [Settings]
 *     responses:
 *       200: { description: The settings row (created with defaults if it somehow doesn't exist yet). }
 *   patch:
 *     summary: Update one or more settings fields
 *     tags: [Settings]
 *     description: Every field is optional -- the frontend saves one section (Notifications, Business, ...) at a time.
 *     responses:
 *       200: { description: The updated settings row. }
 *       400:
 *         description: Validation error.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const GET = withErrorHandling(async () => {
  await requireAuth();
  const settings = await prisma.settings.upsert({ where: { id: "singleton" }, update: {}, create: { id: "singleton" } });
  return NextResponse.json({ settings });
});

export const PATCH = withErrorHandling(async (request: NextRequest) => {
  await requireAuth();
  const input = await parseJsonBody(request, updateSettingsSchema);
  const settings = await prisma.settings.update({ where: { id: "singleton" }, data: input });
  return NextResponse.json({ settings });
});
