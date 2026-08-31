import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/apiError";
import { slugify } from "@/lib/slugify";
import { getStorage } from "@/lib/storage";
import type { CreateSupplierInput, ListSuppliersQuery, UpdateSupplierInput } from "@/modules/suppliers/supplier.schema";

const supplierInclude = {
  currency: true,
  project: true,
  taxRate: true,
  attachments: true,
} satisfies Prisma.SupplierInclude;

export type SupplierWithRelations = Prisma.SupplierGetPayload<{ include: typeof supplierInclude }>;

async function uniqueSlug(displayName: string): Promise<string> {
  const base = slugify(displayName) || "supplier";
  let candidate = base;
  let suffix = 2;
  while (await prisma.supplier.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

export async function listSuppliers(query: ListSuppliersQuery) {
  const where: Prisma.SupplierWhereInput = {
    ...(query.projectId && { projectId: query.projectId }),
    ...(query.active !== undefined && { active: query.active }),
    ...(query.search && {
      OR: [{ displayName: { contains: query.search } }, { email: { contains: query.search } }, { mobile: { contains: query.search } }],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.supplier.findMany({
      where,
      include: supplierInclude,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.supplier.count({ where }),
  ]);

  return { items, total, page: query.page, pageSize: query.pageSize };
}

export async function getSupplier(idOrSlug: string): Promise<SupplierWithRelations> {
  const supplier = await prisma.supplier.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: supplierInclude,
  });
  if (!supplier) throw ApiError.notFound("Supplier not found.");
  return supplier;
}

export async function createSupplier(input: CreateSupplierInput): Promise<SupplierWithRelations> {
  const slug = await uniqueSlug(input.displayName);
  return prisma.supplier.create({ data: { ...input, slug }, include: supplierInclude });
}

export async function updateSupplier(idOrSlug: string, input: UpdateSupplierInput): Promise<SupplierWithRelations> {
  const existing = await getSupplier(idOrSlug);
  return prisma.supplier.update({ where: { id: existing.id }, data: input, include: supplierInclude });
}

export async function deleteSupplier(idOrSlug: string): Promise<void> {
  const existing = await getSupplier(idOrSlug);
  const storage = getStorage();
  await Promise.all(existing.attachments.map((a) => storage.remove(a.storageKey)));
  await prisma.supplier.delete({ where: { id: existing.id } });
}

export async function addSupplierAttachment(idOrSlug: string, file: { name: string; type: string; buffer: Buffer }) {
  const supplier = await getSupplier(idOrSlug);
  const stored = await getStorage().put(`suppliers/${supplier.id}/attachments`, file.name, file.buffer, file.type);
  return prisma.attachment.create({
    data: { supplierId: supplier.id, filename: file.name, mimeType: file.type, size: stored.size, storageKey: stored.key, url: stored.url },
  });
}

export async function removeSupplierAttachment(idOrSlug: string, attachmentId: string): Promise<void> {
  const supplier = await getSupplier(idOrSlug);
  const attachment = supplier.attachments.find((a) => a.id === attachmentId);
  if (!attachment) throw ApiError.notFound("Attachment not found.");
  await getStorage().remove(attachment.storageKey);
  await prisma.attachment.delete({ where: { id: attachmentId } });
}
