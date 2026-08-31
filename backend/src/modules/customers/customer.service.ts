import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/apiError";
import { slugify } from "@/lib/slugify";
import { getStorage } from "@/lib/storage";
import type { CreateCustomerInput, ListCustomersQuery, UpdateCustomerInput } from "@/modules/customers/customer.schema";

const customerInclude = {
  currency: true,
  project: true,
  priceList: true,
  taxRate: true,
  attachments: true,
} satisfies Prisma.CustomerInclude;

export type CustomerWithRelations = Prisma.CustomerGetPayload<{ include: typeof customerInclude }>;

/** Customer numbers look sequential in the frontend seed data
 * ("100001".."100009") — generated here from the current row count rather
 * than accepted from the client, so it can never collide or be spoofed. */
async function nextCustomerNo(): Promise<string> {
  const count = await prisma.customer.count();
  return String(100001 + count);
}

/** Appends -2, -3, ... on collision so two customers named the same thing
 * still get distinct URLs, matching how the frontend's own slugify is used. */
async function uniqueSlug(displayName: string): Promise<string> {
  const base = slugify(displayName) || "customer";
  let candidate = base;
  let suffix = 2;
  while (await prisma.customer.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

export async function listCustomers(query: ListCustomersQuery) {
  const where: Prisma.CustomerWhereInput = {
    ...(query.projectId && { projectId: query.projectId }),
    ...(query.active !== undefined && { active: query.active }),
    ...(query.search && {
      OR: [
        { displayName: { contains: query.search } },
        { email: { contains: query.search } },
        { mobile: { contains: query.search } },
        { customerNo: { contains: query.search } },
      ],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      include: customerInclude,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.customer.count({ where }),
  ]);

  return { items, total, page: query.page, pageSize: query.pageSize };
}

/** Accepts either the DB id or the URL slug — routes reach customers by
 * slug (matching the frontend's /customers/[slug] URLs), everything else
 * by id, so callers shouldn't have to know which one they have. */
export async function getCustomer(idOrSlug: string): Promise<CustomerWithRelations> {
  const customer = await prisma.customer.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: customerInclude,
  });
  if (!customer) throw ApiError.notFound("Customer not found.");
  return customer;
}

export async function createCustomer(input: CreateCustomerInput): Promise<CustomerWithRelations> {
  const [slug, customerNo] = await Promise.all([uniqueSlug(input.displayName), nextCustomerNo()]);

  return prisma.customer.create({
    data: { ...input, slug, customerNo },
    include: customerInclude,
  });
}

export async function updateCustomer(idOrSlug: string, input: UpdateCustomerInput): Promise<CustomerWithRelations> {
  const existing = await getCustomer(idOrSlug);
  return prisma.customer.update({
    where: { id: existing.id },
    data: input,
    include: customerInclude,
  });
}

export async function deleteCustomer(idOrSlug: string): Promise<void> {
  const existing = await getCustomer(idOrSlug);
  // Attachments cascade (schema: onDelete: Cascade); the storage-adapter
  // files themselves are removed first so nothing orphaned is left behind
  // in local disk / S3 once the DB rows are gone.
  const storage = getStorage();
  await Promise.all(existing.attachments.map((a) => storage.remove(a.storageKey)));
  await prisma.customer.delete({ where: { id: existing.id } });
}

export async function addCustomerAttachment(idOrSlug: string, file: { name: string; type: string; buffer: Buffer }) {
  const customer = await getCustomer(idOrSlug);
  const stored = await getStorage().put(`customers/${customer.id}/attachments`, file.name, file.buffer, file.type);

  return prisma.attachment.create({
    data: {
      customerId: customer.id,
      filename: file.name,
      mimeType: file.type,
      size: stored.size,
      storageKey: stored.key,
      url: stored.url,
    },
  });
}

export async function removeCustomerAttachment(idOrSlug: string, attachmentId: string): Promise<void> {
  const customer = await getCustomer(idOrSlug);
  const attachment = customer.attachments.find((a) => a.id === attachmentId);
  if (!attachment) throw ApiError.notFound("Attachment not found.");

  await getStorage().remove(attachment.storageKey);
  await prisma.attachment.delete({ where: { id: attachmentId } });
}
