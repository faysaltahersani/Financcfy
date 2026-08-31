import { NextResponse, type NextRequest } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { parseJsonBody, parseSearchParams } from "@/lib/validate";
import { requireAuth } from "@/lib/auth-middleware";
import { createCustomerSchema, listCustomersQuerySchema } from "@/modules/customers/customer.schema";
import { createCustomer, listCustomers } from "@/modules/customers/customer.service";

/**
 * @openapi
 * /api/customers:
 *   get:
 *     summary: List customers
 *     tags: [Customers]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 25 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Matches display name, email, mobile, or customer number.
 *       - in: query
 *         name: projectId
 *         schema: { type: string }
 *       - in: query
 *         name: active
 *         schema: { type: string, enum: ["true", "false"] }
 *     responses:
 *       200:
 *         description: A page of customers.
 *   post:
 *     summary: Create a customer
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [displayName]
 *             properties:
 *               displayName: { type: string }
 *     responses:
 *       200:
 *         description: The created customer.
 *       400:
 *         description: Validation error.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
  await requireAuth();
  const query = parseSearchParams(request, listCustomersQuerySchema);
  const result = await listCustomers(query);
  return NextResponse.json(result);
});

export const POST = withErrorHandling(async (request: NextRequest) => {
  await requireAuth();
  const input = await parseJsonBody(request, createCustomerSchema);
  const customer = await createCustomer(input);
  return NextResponse.json({ customer });
});
