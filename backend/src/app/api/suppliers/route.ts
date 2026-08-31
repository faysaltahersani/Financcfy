import { NextResponse, type NextRequest } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { parseJsonBody, parseSearchParams } from "@/lib/validate";
import { requireAuth } from "@/lib/auth-middleware";
import { createSupplierSchema, listSuppliersQuerySchema } from "@/modules/suppliers/supplier.schema";
import { createSupplier, listSuppliers } from "@/modules/suppliers/supplier.service";

/**
 * @openapi
 * /api/suppliers:
 *   get:
 *     summary: List suppliers
 *     tags: [Suppliers]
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
 *       - in: query
 *         name: projectId
 *         schema: { type: string }
 *       - in: query
 *         name: active
 *         schema: { type: string, enum: ["true", "false"] }
 *     responses:
 *       200: { description: A page of suppliers. }
 *   post:
 *     summary: Create a supplier
 *     tags: [Suppliers]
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
 *       200: { description: The created supplier. }
 *       400:
 *         description: Validation error.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const GET = withErrorHandling(async (request: NextRequest) => {
  await requireAuth();
  const query = parseSearchParams(request, listSuppliersQuerySchema);
  const result = await listSuppliers(query);
  return NextResponse.json(result);
});

export const POST = withErrorHandling(async (request: NextRequest) => {
  await requireAuth();
  const input = await parseJsonBody(request, createSupplierSchema);
  const supplier = await createSupplier(input);
  return NextResponse.json({ supplier });
});
