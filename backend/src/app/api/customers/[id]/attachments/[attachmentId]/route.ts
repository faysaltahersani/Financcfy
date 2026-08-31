import { NextResponse, type NextRequest } from "next/server";
import { withErrorHandling } from "@/lib/apiError";
import { requireAuth } from "@/lib/auth-middleware";
import { removeCustomerAttachment } from "@/modules/customers/customer.service";

type Params = { params: Promise<{ id: string; attachmentId: string }> };

/**
 * @openapi
 * /api/customers/{id}/attachments/{attachmentId}:
 *   delete:
 *     summary: Remove an attachment from a customer
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: attachmentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Deleted. }
 *       404:
 *         description: Not found.
 *         content: { application/json: { schema: { $ref: "#/components/schemas/Error" } } }
 */
export const DELETE = withErrorHandling(async (_request: NextRequest, { params }: Params) => {
  await requireAuth();
  const { id, attachmentId } = await params;
  await removeCustomerAttachment(id, attachmentId);
  return NextResponse.json({ success: true });
});
