import { NextResponse, type NextRequest } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { parseJsonBody } from "@/lib/validate";
import { requireAuth } from "@/lib/auth-middleware";
import { updateCustomerSchema } from "@/modules/customers/customer.schema";
import { deleteCustomer, getCustomer, updateCustomer } from "@/modules/customers/customer.service";

type Params = { params: Promise<{ id: string }> };

/**
 * @openapi
 * /api/customers/{id}:
 *   get:
 *     summary: Get a customer by id or slug
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The customer. }
 *       404:
 *         description: Not found.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 *   patch:
 *     summary: Update a customer
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The updated customer. }
 *       404:
 *         description: Not found.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 *   delete:
 *     summary: Delete a customer
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Deleted. }
 *       404:
 *         description: Not found.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const GET = withErrorHandling(async (_request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id } = await params;
  const customer = await getCustomer(id);
  return NextResponse.json({ customer });
});

export const PATCH = withErrorHandling(async (request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id } = await params;
  const input = await parseJsonBody(request, updateCustomerSchema);
  const customer = await updateCustomer(id, input);
  return NextResponse.json({ customer });
});

export const DELETE = withErrorHandling(async (_request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id } = await params;
  await deleteCustomer(id);
  return NextResponse.json({ success: true });
});
