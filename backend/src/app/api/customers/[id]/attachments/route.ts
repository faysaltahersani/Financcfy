import { NextResponse, type NextRequest } from "next/server";
import { ApiError, withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { addCustomerAttachment } from "@/modules/customers/customer.service";

type Params = { params: Promise<{ id: string }> };

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * @openapi
 * /api/customers/{id}/attachments:
 *   post:
 *     summary: Upload an attachment to a customer
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file: { type: string, format: binary }
 *     responses:
 *       200: { description: The stored attachment. }
 *       400:
 *         description: Missing file, or file too large.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const POST = withErrorHandling(async (request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id } = await params;

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) throw ApiError.badRequest("A 'file' field is required.");
  if (file.size > MAX_FILE_BYTES) throw ApiError.badRequest(`File exceeds the ${MAX_FILE_BYTES / (1024 * 1024)} MB limit.`);

  const buffer = Buffer.from(await file.arrayBuffer());
  const attachment = await addCustomerAttachment(id, {
    name: file.name,
    type: file.type || "application/octet-stream",
    buffer,
  });

  return NextResponse.json({ attachment });
});
