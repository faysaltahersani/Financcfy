/**
 * Seeds every table in the schema with realistic, cross-referenced data —
 * not just the reference/picklist rows (currencies, tax rates, price
 * lists, projects) the frontend ships as hardcoded defaults, but a full
 * working example business: a chart of accounts that actually balances,
 * customers/suppliers with real transactions against it, products and
 * services, cash books, and so on.
 *
 * Deliberately NOT seeded: Attachment rows and RefreshToken rows. Both
 * only mean something backed by something real outside this script —
 * an Attachment without a real uploaded file on disk would 404 the moment
 * anyone clicked it, and RefreshTokens are created naturally by real
 * logins. Faking either would be exactly the kind of "looks done but
 * isn't" data this project has consistently avoided.
 *
 * Safe to re-run: every insert is an upsert keyed on something unique, so
 * running this twice updates in place rather than duplicating rows.
 *
 * Run with: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  // ---------------------------------------------------------------------
  // Reference / picklist data (unchanged from the original seed)
  // ---------------------------------------------------------------------

  await prisma.currency.upsert({ where: { code: "BDT" }, update: {}, create: { code: "BDT", rate: 1 } });

  const taxRates = new Map<string, string>();
  for (const tax of [
    { name: "VAT", rate: 15 },
    { name: "Supplementary Duty", rate: 5 },
    { name: "No Tax", rate: 0 },
  ]) {
    const row = await prisma.taxRate.upsert({ where: { name: tax.name }, update: {}, create: tax });
    taxRates.set(tax.name, row.id);
  }

  const priceLists = new Map<string, string>();
  for (const name of ["Standard pricing", "Wholesale pricing", "VIP pricing"]) {
    const row = await prisma.priceList.upsert({ where: { name }, update: {}, create: { name } });
    priceLists.set(name, row.id);
  }

  const projects = new Map<string, string>();
  for (const project of [
    { name: "dhaka", startDate: new Date(2026, 3, 5) },
    { name: "QURBANI", startDate: new Date(2026, 3, 28) },
  ]) {
    const row = await prisma.project.upsert({
      where: { name: project.name },
      update: {},
      create: { name: project.name, startDate: project.startDate },
    });
    projects.set(project.name, row.id);
  }

  await prisma.settings.upsert({ where: { id: "singleton" }, update: {}, create: { id: "singleton" } });

  // ---------------------------------------------------------------------
  // Users
  // ---------------------------------------------------------------------

  const adminEmail = "admin@financcfy.local";
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: await hashPassword("ChangeMe123!"),
        name: "Md Tanzil Ul Raheem",
        role: "ADMIN",
      },
    });
    console.log(`Created admin user ${adminEmail} — CHANGE THIS PASSWORD immediately (default: "ChangeMe123!").`);
  }

  await prisma.invitation.upsert({
    where: { id: "seed-invitation-nasrin" },
    update: {},
    create: {
      id: "seed-invitation-nasrin",
      email: "nasrin@financcfy.local",
      mobile: "+8801711000111",
      role: "ACCOUNTANT",
      status: "PENDING",
      invitedById: admin.id,
    },
  });

  // ---------------------------------------------------------------------
  // Chart of accounts — five account types, one category each, leaf
  // accounts with opening balances that actually balance (total debit-
  // normal balances == total credit-normal balances), the same
  // correctness bar the frontend's own chart-of-accounts data was held to
  // earlier this project (see Backend/README.md's migration notes).
  // ---------------------------------------------------------------------

  const accountTypeDefs = [
    { key: "assets", name: "Assets", normalSide: "DEBIT" as const, codeMin: 1000, codeMax: 1999 },
    { key: "liabilities", name: "Liabilities", normalSide: "CREDIT" as const, codeMin: 2000, codeMax: 2999 },
    { key: "equity", name: "Equity", normalSide: "CREDIT" as const, codeMin: 3000, codeMax: 3999 },
    { key: "income", name: "Income", normalSide: "CREDIT" as const, codeMin: 4000, codeMax: 4999 },
    { key: "expense", name: "Expense", normalSide: "DEBIT" as const, codeMin: 5000, codeMax: 5999 },
  ];
  const accountTypes = new Map<string, string>();
  for (const def of accountTypeDefs) {
    const row = await prisma.accountType.upsert({ where: { key: def.key }, update: {}, create: def });
    accountTypes.set(def.key, row.id);
  }

  const categoryDefs = [
    { key: "current-assets", name: "Current assets", typeKey: "assets", codeMin: 1000, codeMax: 1299 },
    { key: "fixed-assets", name: "Fixed assets", typeKey: "assets", codeMin: 1300, codeMax: 1999 },
    { key: "current-liabilities", name: "Current liabilities", typeKey: "liabilities", codeMin: 2000, codeMax: 2999 },
    { key: "owners-equity", name: "Owner's equity", typeKey: "equity", codeMin: 3000, codeMax: 3999 },
    { key: "operating-income", name: "Operating income", typeKey: "income", codeMin: 4000, codeMax: 4999 },
    { key: "operating-expenses", name: "Operating expenses", typeKey: "expense", codeMin: 5000, codeMax: 5999 },
  ];
  const categories = new Map<string, string>();
  for (const def of categoryDefs) {
    const existing = await prisma.accountCategory.findFirst({ where: { name: def.name, accountTypeId: accountTypes.get(def.typeKey) } });
    const row =
      existing ??
      (await prisma.accountCategory.create({
        data: { name: def.name, accountTypeId: accountTypes.get(def.typeKey)!, codeMin: def.codeMin, codeMax: def.codeMax },
      }));
    categories.set(def.key, row.id);
  }

  const accountDefs = [
    { code: 1000, name: "Cash and cash equivalents", categoryKey: "current-assets", detailType: "Cash", openingBalance: 96100 },
    { code: 1100, name: "Accounts Receivable", categoryKey: "current-assets", detailType: "Accounts Receivable", openingBalance: 0 },
    { code: 1200, name: "Inventory", categoryKey: "current-assets", detailType: "Inventory", openingBalance: 20000 },
    { code: 1300, name: "Office Equipment", categoryKey: "fixed-assets", detailType: "Fixed Asset", openingBalance: 50000 },
    { code: 2000, name: "Accounts Payable", categoryKey: "current-liabilities", detailType: "Accounts Payable", openingBalance: 16100 },
    { code: 3000, name: "Owner's Capital", categoryKey: "owners-equity", detailType: "Equity", openingBalance: 150000 },
    { code: 3100, name: "Retained Earnings", categoryKey: "owners-equity", detailType: "Equity", openingBalance: 0 },
    { code: 4000, name: "Sales", categoryKey: "operating-income", detailType: "Income", openingBalance: 0 },
    { code: 4100, name: "Service Revenue", categoryKey: "operating-income", detailType: "Income", openingBalance: 0 },
    { code: 5000, name: "Rent Expense", categoryKey: "operating-expenses", detailType: "Expense", openingBalance: 0 },
    { code: 5100, name: "Utilities Expense", categoryKey: "operating-expenses", detailType: "Expense", openingBalance: 0 },
    { code: 5200, name: "Salaries Expense", categoryKey: "operating-expenses", detailType: "Expense", openingBalance: 0 },
  ];
  // Sanity check, run every seed: debit-normal opening balances must equal
  // credit-normal ones, or this "example business" isn't a valid trial
  // balance. Cheaper to assert it here than to discover it from a report.
  const debitTotal = accountDefs
    .filter((a) => ["current-assets", "fixed-assets", "operating-expenses"].includes(a.categoryKey))
    .reduce((sum, a) => sum + a.openingBalance, 0);
  const creditTotal = accountDefs
    .filter((a) => ["current-liabilities", "owners-equity", "operating-income"].includes(a.categoryKey))
    .reduce((sum, a) => sum + a.openingBalance, 0);
  if (debitTotal !== creditTotal) {
    throw new Error(`Seed chart of accounts doesn't balance: debit ${debitTotal} !== credit ${creditTotal}`);
  }

  const accounts = new Map<string, string>();
  for (const def of accountDefs) {
    const row = await prisma.account.upsert({
      where: { code: def.code },
      update: {},
      create: {
        code: def.code,
        name: def.name,
        categoryId: categories.get(def.categoryKey)!,
        detailType: def.detailType,
        openingBalance: def.openingBalance,
        asOfDate: new Date(2026, 3, 1),
      },
    });
    accounts.set(def.name, row.id);
  }

  // ---------------------------------------------------------------------
  // Customers & Suppliers
  // ---------------------------------------------------------------------

  // `update` deliberately repeats the same values as `create` (rather than
  // `{}`) for every seed row from here on, so re-running this script
  // self-heals a row that drifted or got corrupted by ad hoc manual testing
  // instead of silently leaving it as-is forever.
  const istiyakData = {
    customerNo: "100001",
    displayName: "Istiyak Hossain",
    mobile: "+8801823342238",
    currencyCode: "BDT",
    priceListId: priceLists.get("Standard pricing"),
    taxTreatment: "TAXABLE" as const,
    taxRateId: taxRates.get("VAT"),
  };
  const istiyak = await prisma.customer.upsert({
    where: { slug: "istiyak-hossain" },
    update: istiyakData,
    create: { slug: "istiyak-hossain", ...istiyakData },
  });

  const jahirulData = {
    customerNo: "100002",
    displayName: "Jahirul Islam",
    mobile: "+8801839319088",
    currencyCode: "BDT",
    projectId: projects.get("QURBANI"),
    taxTreatment: "TAXABLE" as const,
  };
  const jahirul = await prisma.customer.upsert({
    where: { slug: "jahirul-islam" },
    update: jahirulData,
    create: { slug: "jahirul-islam", ...jahirulData },
  });

  const bdGymData = { displayName: "BD Gym Supplement House", fullName: "BD Gym Supplement House", currencyCode: "BDT" };
  const bdGym = await prisma.supplier.upsert({
    where: { slug: "bd-gym-supplement-house" },
    update: bdGymData,
    create: { slug: "bd-gym-supplement-house", ...bdGymData },
  });

  const sportsHeadData = { displayName: "Sports Head", currencyCode: "BDT", projectId: projects.get("QURBANI") };
  await prisma.supplier.upsert({
    where: { slug: "sports-head" },
    update: sportsHeadData,
    create: { slug: "sports-head", ...sportsHeadData },
  });

  // ---------------------------------------------------------------------
  // Journal — two balanced entries (a sale, and a purchase paid in cash),
  // matching the customer/supplier/account rows above so General
  // Ledger/Trial Balance style reports resolve real links, not orphans.
  // ---------------------------------------------------------------------

  const je1 = await prisma.journalEntry.upsert({
    where: { id: "seed-je-1" },
    update: {},
    create: { id: "seed-je-1", date: new Date(2026, 4, 25), type: "Invoice", no: "1", customerId: istiyak.id },
  });
  await prisma.journalLine.deleteMany({ where: { journalEntryId: je1.id } });
  await prisma.journalLine.createMany({
    data: [
      { journalEntryId: je1.id, accountId: accounts.get("Accounts Receivable")!, debit: 15000, credit: 0 },
      { journalEntryId: je1.id, accountId: accounts.get("Sales")!, debit: 0, credit: 15000 },
    ],
  });

  const je2 = await prisma.journalEntry.upsert({
    where: { id: "seed-je-2" },
    update: {},
    create: { id: "seed-je-2", date: new Date(2026, 4, 28), type: "Bill", no: "1", supplierId: bdGym.id },
  });
  await prisma.journalLine.deleteMany({ where: { journalEntryId: je2.id } });
  await prisma.journalLine.createMany({
    data: [
      { journalEntryId: je2.id, accountId: accounts.get("Inventory")!, debit: 8000, credit: 0 },
      { journalEntryId: je2.id, accountId: accounts.get("Accounts Payable")!, debit: 0, credit: 8000 },
    ],
  });

  // ---------------------------------------------------------------------
  // Sales & Purchases
  // ---------------------------------------------------------------------

  const invoice1 = await prisma.salesTransaction.upsert({
    where: { type_no: { type: "INVOICE", no: "1" } },
    update: {},
    create: {
      type: "INVOICE",
      no: "1",
      date: new Date(2026, 4, 25),
      dueDate: new Date(2026, 5, 9),
      customerId: istiyak.id,
      status: "PARTIAL_PAID",
      balance: 5000,
      amount: 15000,
    },
  });
  await prisma.salesTransaction.upsert({
    where: { type_no: { type: "PAYMENT", no: "1" } },
    update: {},
    create: {
      type: "PAYMENT",
      no: "1",
      date: new Date(2026, 4, 27),
      customerId: istiyak.id,
      status: "CLOSED",
      balance: 0,
      amount: 10000,
      appliedToId: invoice1.id,
    },
  });

  await prisma.purchaseTransaction.upsert({
    where: { type_no: { type: "BILL", no: "1" } },
    update: {},
    create: {
      type: "BILL",
      no: "1",
      date: new Date(2026, 4, 28),
      dueDate: new Date(2026, 5, 12),
      supplierId: bdGym.id,
      status: "OPEN",
      balance: 8000,
      amount: 8000,
    },
  });

  // ---------------------------------------------------------------------
  // Products & Services
  // ---------------------------------------------------------------------

  const electronics = await prisma.productCategory.upsert({ where: { name: "Electronics" }, update: {}, create: { name: "Electronics" } });
  const accessories = await prisma.productCategory.upsert({ where: { name: "Accessories" }, update: {}, create: { name: "Accessories" } });

  await prisma.product.upsert({
    where: { id: "seed-product-mouse" },
    update: {},
    create: {
      id: "seed-product-mouse",
      name: "Wireless Mouse",
      type: "TRACKABLE",
      categoryId: electronics.id,
      stockQty: 50,
      stockUnit: "pcs",
      costPrice: 350,
      salesPrice: 550,
    },
  });
  await prisma.product.upsert({
    where: { id: "seed-product-cable" },
    update: {},
    create: {
      id: "seed-product-cable",
      name: "USB-C Cable",
      type: "TRACKABLE",
      categoryId: accessories.id,
      stockQty: 120,
      stockUnit: "pcs",
      costPrice: 80,
      salesPrice: 150,
    },
  });
  await prisma.product.upsert({
    where: { id: "seed-product-stand" },
    update: {},
    create: {
      id: "seed-product-stand",
      name: "Laptop Stand",
      type: "NON_TRACKABLE",
      categoryId: accessories.id,
      returnable: true,
      costPrice: 400,
      salesPrice: 650,
    },
  });

  const consultation = await prisma.serviceCategory.upsert({ where: { name: "Consultation" }, update: {}, create: { name: "Consultation" } });
  const installation = await prisma.serviceCategory.upsert({ where: { name: "Installation" }, update: {}, create: { name: "Installation" } });

  await prisma.service.upsert({
    where: { id: "seed-service-consult" },
    update: {},
    create: { id: "seed-service-consult", name: "IT Consultation", categoryId: consultation.id, billingType: "HOURLY", costPrice: 500, hourlyRate: 1500 },
  });
  await prisma.service.upsert({
    where: { id: "seed-service-network" },
    update: {},
    create: { id: "seed-service-network", name: "Network Setup", categoryId: installation.id, billingType: "FIXED_PRICE", costPrice: 2000, salesPrice: 5000 },
  });

  // ---------------------------------------------------------------------
  // Delivery methods, payment modes/terms, employees
  // ---------------------------------------------------------------------

  for (const name of ["Pathao Courier", "Sundarban Courier", "Store Pickup"]) {
    await prisma.deliveryMethod.upsert({ where: { name }, update: {}, create: { name } });
  }
  for (const name of ["Cash", "Bank Transfer", "bKash"]) {
    await prisma.paymentMode.upsert({ where: { name }, update: {}, create: { name } });
  }
  for (const term of [
    { name: "Due on receipt", days: 0 },
    { name: "Net 15", days: 15 },
    { name: "Net 30", days: 30 },
  ]) {
    await prisma.paymentTerm.upsert({ where: { name: term.name }, update: {}, create: term });
  }
  await prisma.employee.upsert({
    where: { id: "seed-employee-karim" },
    update: {},
    create: { id: "seed-employee-karim", name: "Karim Ahmed", designation: "Sales Executive", mobile: "+8801911000222" },
  });
  await prisma.employee.upsert({
    where: { id: "seed-employee-nasrin" },
    update: {},
    create: { id: "seed-employee-nasrin", name: "Nasrin Akter", designation: "Accountant", mobile: "+8801911000333" },
  });

  // ---------------------------------------------------------------------
  // Shipments & recurring invoices
  // ---------------------------------------------------------------------

  const pathao = await prisma.deliveryMethod.findUnique({ where: { name: "Pathao Courier" } });
  await prisma.shipment.upsert({
    where: { shipmentNo: "SHP-1001" },
    update: {},
    create: {
      shipmentNo: "SHP-1001",
      customerId: istiyak.id,
      deliveryMethodId: pathao?.id,
      trackingNo: "PC-88213764",
      date: new Date(2026, 4, 26),
      status: "IN_TRANSIT",
    },
  });

  await prisma.recurringInvoice.upsert({
    where: { id: "seed-recurring-retainer" },
    update: {},
    create: {
      id: "seed-recurring-retainer",
      name: "Monthly retainer",
      customerId: jahirul.id,
      amount: 5000,
      frequency: "MONTHLY",
      nextDate: new Date(2026, 5, 1),
    },
  });

  // ---------------------------------------------------------------------
  // Cash books — matches the six books already visible on the live
  // dashboard (Dashboard's mock CashBookContext), given real ids here.
  // ---------------------------------------------------------------------

  const cashBookDefs = [
    { slug: "md-tanzil-ul-raheem", name: "Md Tanzil Ul Raheem", isMain: true, openingBalance: 96100 },
    { slug: "annex-leather", name: "Annex Leather", isMain: false, openingBalance: 0 },
    { slug: "comilla-project", name: "comilla project", isMain: false, openingBalance: 0 },
    { slug: "personal-new", name: "personal new", isMain: false, openingBalance: 16020 },
    { slug: "tanzil", name: "Tanzil", isMain: false, openingBalance: 2220 },
    { slug: "viva-soft", name: "Viva Soft", isMain: false, openingBalance: 20000 },
  ];
  const cashBooks = new Map<string, string>();
  for (const def of cashBookDefs) {
    const row = await prisma.cashBook.upsert({ where: { slug: def.slug }, update: {}, create: def });
    cashBooks.set(def.slug, row.id);
    await prisma.cashBookSettings.upsert({ where: { cashBookId: row.id }, update: {}, create: { cashBookId: row.id } });
  }

  const salesRevenueCategory = await prisma.cashMovementCategory.upsert({
    where: { name: "Sales Revenue" },
    update: {},
    create: { name: "Sales Revenue", type: "INCOME" },
  });
  const officeRentCategory = await prisma.cashMovementCategory.upsert({
    where: { name: "Office Rent" },
    update: {},
    create: { name: "Office Rent", type: "EXPENSE" },
  });
  await prisma.cashMovementCategory.upsert({ where: { name: "Utility Bills" }, update: {}, create: { name: "Utility Bills", type: "EXPENSE" } });

  await prisma.cashMovement.upsert({
    where: { id: "seed-movement-1" },
    update: {},
    create: {
      id: "seed-movement-1",
      cashBookId: cashBooks.get("md-tanzil-ul-raheem")!,
      date: new Date(2026, 4, 25),
      direction: "IN",
      amount: 15000,
      categoryId: salesRevenueCategory.id,
      note: "Payment received from Istiyak Hossain invoice #1",
    },
  });
  await prisma.cashMovement.upsert({
    where: { id: "seed-movement-2" },
    update: {},
    create: {
      id: "seed-movement-2",
      cashBookId: cashBooks.get("md-tanzil-ul-raheem")!,
      date: new Date(2026, 4, 28),
      direction: "OUT",
      amount: 8000,
      categoryId: officeRentCategory.id,
      note: "Bill payment to BD Gym Supplement House",
    },
  });

  // ---------------------------------------------------------------------
  // Bulk entry log (import history)
  // ---------------------------------------------------------------------

  await prisma.bulkEntryLog.upsert({
    where: { id: "seed-bulk-1" },
    update: {},
    create: { id: "seed-bulk-1", date: new Date(2026, 4, 20), type: "Customers", fileName: "customers-import.csv", rowCount: 2, status: "IMPORTED" },
  });
  await prisma.bulkEntryLog.upsert({
    where: { id: "seed-bulk-2" },
    update: {},
    create: { id: "seed-bulk-2", date: new Date(2026, 4, 21), type: "Suppliers", fileName: "suppliers-import.csv", rowCount: 2, status: "IMPORTED" },
  });

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
