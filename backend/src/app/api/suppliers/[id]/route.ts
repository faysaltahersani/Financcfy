import { NextResponse, type NextRequest } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { parseJsonBody } from "@/lib/validate";
import { requireAuth } from "@/lib/auth-middleware";
import { updateSupplierSchema } from "@/modules/suppliers/supplier.schema";
import { deleteSupplier, getSupplier, updateSupplier } from "@/modules/suppliers/supplier.service";

type Params = { params: Promise<{ id: string }> };

/**
 * @openapi
 * /api/suppliers/{id}:
 *   get:
 *     summary: Get a supplier by id or slug
 *     tags: [Suppliers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The supplier. }
 *       404:
 *         description: Not found.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 *   patch:
 *     summary: Update a supplier
 *     tags: [Suppliers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The updated supplier. }
 *       404:
 *         description: Not found.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 *   delete:
 *     summary: Delete a supplier
 *     tags: [Suppliers]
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
  const supplier = await getSupplier(id);
  return NextResponse.json({ supplier });
});

export const PATCH = withErrorHandling(async (request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id } = await params;
  const input = await parseJsonBody(request, updateSupplierSchema);
  const supplier = await updateSupplier(id, input);
  return NextResponse.json({ supplier });
});

export const DELETE = withErrorHandling(async (_request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id } = await params;
  await deleteSupplier(id);
  return NextResponse.json({ success: true });
});
