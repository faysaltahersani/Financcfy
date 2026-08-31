"use client";

import { useEffect, useId, useState } from "react";
import { Check, ChevronDown, ChevronLeft, Info, LineChart, Pencil, Plus, Trash2, X } from "lucide-react";
import Toggle from "@/components/ui/Toggle";
import Pill from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import RulesPanel, { type Rule } from "@/components/ui/RulesPanel";
import { useCashBooks, type CashBookSettings } from "@/components/dashboard/CashBookContext";
import { useDeliveryMethodsStore } from "@/components/settings/deliveryMethods";
import { useTaxesStore, type TaxRate } from "@/components/settings/taxes";
import { useCurrenciesStore, type CurrencyRow } from "@/components/settings/currencies";

const DEFAULT_CASH_BOOK_SETTINGS: CashBookSettings = {
  allowDirectCashIn: true,
  allowCreateSubBook: true,
  allowCashInRequest: false,
  enableCashOutApproval: false,
  allowAutoAccept: true,
};

const TOP_TABS = [
  "General",
  "Notifications",
  "Business",
  "Cash books",
  "Contacts",
  "Categories",
  "Payment modes",
  "Taxes",
  "Terms",
  "Email",
  "Sms",
  "Reminder",
  "Doc customization",
  "Currency",
  "Delivery methods",
  "Employees",
] as const;

type TopTab = (typeof TOP_TABS)[number];

const SUB_NAV_ITEMS = ["Transactions", "Sales", "Purchases", "Customers & Suppliers", "Accounts"] as const;

type SubNavItem = (typeof SUB_NAV_ITEMS)[number];

type DataSettings = {
  tableRows: number;
  numberingSystem: string;
  decimalPlaces: string;
  roundingType: string;
  dateFormat: string;
  editDeletionPeriod: number;
  voucherRule: "warning" | "auto-assign";
  allowNegativeBalance: boolean;
  lowBalanceWarning: number;

  // Notifications
  notifyNewInvoice: boolean;
  notifyPaymentReceived: boolean;
  notifyLowBalance: boolean;
  notifyOverdueInvoice: boolean;
  notifyNewBill: boolean;
  notifyBillDue: boolean;
  notifyMemberJoined: boolean;
  notifyViaSms: boolean;

  // Business
  businessName: string;
  businessIndustry: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  businessTaxId: string;
  fiscalYearStart: string;

  // Contacts
  contactAutoNumber: boolean;
  contactNumberPrefix: string;
  contactRequireEmail: boolean;
  contactDefaultCurrency: string;

  // Email
  emailFromName: string;
  emailReplyTo: string;
  emailAutoSendInvoice: boolean;
  emailFooter: string;

  // Sms
  smsSenderId: string;
  smsAutoSendReminders: boolean;
  smsAutoSendReceipts: boolean;

  // Doc customization
  docShowLogo: boolean;
  docPrimaryColor: string;
  docInvoicePrefix: string;
  docNextInvoiceNo: number;
  docFooterNote: string;

  // Currency
  baseCurrency: string;
};

const DEFAULT_SETTINGS: DataSettings = {
  tableRows: 10,
  numberingSystem: "International (100,000.00)",
  decimalPlaces: "2",
  roundingType: "Half ceil",
  dateFormat: "dd/MM/yyyy",
  editDeletionPeriod: 30,
  voucherRule: "warning",
  allowNegativeBalance: true,
  lowBalanceWarning: 0,

  notifyNewInvoice: true,
  notifyPaymentReceived: true,
  notifyLowBalance: true,
  notifyOverdueInvoice: true,
  notifyNewBill: false,
  notifyBillDue: true,
  notifyMemberJoined: true,
  notifyViaSms: false,

  businessName: "Md Tanzil Ul Raheem",
  businessIndustry: "Retail",
  businessAddress: "",
  businessPhone: "",
  businessEmail: "",
  businessTaxId: "",
  fiscalYearStart: "January",

  contactAutoNumber: true,
  contactNumberPrefix: "CUS-",
  contactRequireEmail: false,
  contactDefaultCurrency: "BDT",

  emailFromName: "Md Tanzil Ul Raheem",
  emailReplyTo: "",
  emailAutoSendInvoice: true,
  emailFooter: "Thank you for your business.",

  smsSenderId: "",
  smsAutoSendReminders: false,
  smsAutoSendReceipts: false,

  docShowLogo: true,
  docPrimaryColor: "#0f766e",
  docInvoicePrefix: "INV-",
  docNextInvoiceNo: 11,
  docFooterNote: "Thank you for your business.",

  baseCurrency: "BDT",
};

const SETTINGS_STORAGE_KEY = "financcfy:settings:data";

function loadStoredSettings(): DataSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function TabPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex flex-1 items-center justify-center bg-gray-50 py-24 text-sm text-gray-400">
      {label} isn&apos;t wired up in this preview yet.
    </div>
  );
}

function FieldLabel({ htmlFor, text, withInfo }: { htmlFor: string; text: string; withInfo?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={htmlFor} className="text-sm text-slate-700">
        {text}
      </label>
      {withInfo && <Info className="h-3.5 w-3.5 text-brand-600" />}
    </div>
  );
}

function SelectField({
  id,
  label,
  withInfo,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  withInfo?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel htmlFor={id} text={label} withInfo={withInfo} />
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full appearance-none rounded-md border border-gray-300 bg-white px-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </div>
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  id: string;
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "number" | "color";
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel htmlFor={id} text={label} />
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`rounded-md border border-gray-300 bg-white text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 ${
          type === "color" ? "h-10 w-full p-1" : "h-10 w-full px-3"
        }`}
      />
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 last:border-b-0">
      <div>
        <p className="text-sm font-medium text-slate-800">{title}</p>
        {description && <p className="text-xs text-gray-400">{description}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function SettingsSectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 overflow-y-auto px-8 py-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function DataSettingsForm({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const tableRowsId = useId();
  const numberingSystemId = useId();
  const decimalPlacesId = useId();
  const roundingTypeId = useId();
  const dateFormatId = useId();
  const editDeletionPeriodId = useId();
  const lowBalanceId = useId();

  return (
    <div className="flex-1 px-8 py-6">
      <h2 className="text-lg font-bold text-slate-900">Data settings</h2>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor={tableRowsId} text="Table rows" />
          <input
            id={tableRowsId}
            type="number"
            value={settings.tableRows}
            onChange={(e) => onChange("tableRows", Number(e.target.value))}
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </div>

        <SelectField
          id={numberingSystemId}
          label="Numbering system"
          withInfo
          value={settings.numberingSystem}
          onChange={(value) => onChange("numberingSystem", value)}
          options={["International (100,000.00)", "Indian (1,00,000.00)"]}
        />

        <SelectField
          id={decimalPlacesId}
          label="Decimal places"
          withInfo
          value={settings.decimalPlaces}
          onChange={(value) => onChange("decimalPlaces", value)}
          options={["0", "1", "2", "3", "4"]}
        />

        <SelectField
          id={roundingTypeId}
          label="Rounding type"
          withInfo
          value={settings.roundingType}
          onChange={(value) => onChange("roundingType", value)}
          options={["Half ceil", "Half floor", "Half up", "Half down"]}
        />

        <SelectField
          id={dateFormatId}
          label="Date format"
          value={settings.dateFormat}
          onChange={(value) => onChange("dateFormat", value)}
          options={["dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd", "dd-MM-yyyy"]}
        />

        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor={editDeletionPeriodId} text="Edit and deletion period" withInfo />
          <div className="relative">
            <input
              id={editDeletionPeriodId}
              type="number"
              value={settings.editDeletionPeriod}
              onChange={(e) => onChange("editDeletionPeriod", Number(e.target.value))}
              className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 pr-14 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
              Days
            </span>
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-3">
          <span className="text-sm font-semibold text-slate-800">Voucher conflict resolving rule</span>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="radio"
              name="voucher-conflict-rule"
              checked={settings.voucherRule === "warning"}
              onChange={() => onChange("voucherRule", "warning")}
              className="h-4 w-4 border-gray-300 text-brand-700 focus:ring-brand-600"
            />
            Display a warning when a duplicate voucher number is detected
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="radio"
              name="voucher-conflict-rule"
              checked={settings.voucherRule === "auto-assign"}
              onChange={() => onChange("voucherRule", "auto-assign")}
              className="h-4 w-4 border-gray-300 text-brand-700 focus:ring-brand-600"
            />
            Automatically assign the next available number on save
          </label>
        </div>

        <div className="col-span-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800">Allow negative balance</span>
          <Toggle
            checked={settings.allowNegativeBalance}
            onChange={(value) => onChange("allowNegativeBalance", value)}
            label="Allow negative balance"
          />
        </div>

        <div className="col-span-2 flex flex-col gap-1.5">
          <label htmlFor={lowBalanceId} className="text-sm font-semibold text-slate-800">
            Warning for low balance
          </label>
          <input
            id={lowBalanceId}
            type="number"
            value={settings.lowBalanceWarning}
            onChange={(e) => onChange("lowBalanceWarning", Number(e.target.value))}
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </div>
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6">
        <h2 className="text-lg font-bold text-slate-900">Notification settings</h2>
      </div>
    </div>
  );
}

function SubNavRow({
  item,
  isActive,
  onClick,
  collapsed,
  onToggleCollapse,
}: {
  item: SubNavItem;
  isActive: boolean;
  onClick: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        className={`flex flex-1 items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
          isActive ? "bg-table-head font-semibold text-slate-900" : "text-slate-400 hover:text-slate-600"
        }`}
      >
        {item === "Transactions" && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-900 text-white">
            <LineChart className="h-3.5 w-3.5" />
          </span>
        )}
        {item}
      </button>
      {isActive && item === "Transactions" && (
        <button
          type="button"
          aria-label={collapsed ? "Expand" : "Collapse"}
          aria-expanded={!collapsed}
          onClick={onToggleCollapse}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-brand-600/50 text-brand-700 transition-colors hover:bg-brand-100"
        >
          <ChevronLeft className={`h-3.5 w-3.5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  );
}

function GeneralTab({
  subNav,
  onSubNavChange,
  settings,
  onSettingsChange,
  transactionsCollapsed,
  onToggleTransactionsCollapsed,
}: {
  subNav: SubNavItem;
  onSubNavChange: (item: SubNavItem) => void;
  settings: DataSettings;
  onSettingsChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
  transactionsCollapsed: boolean;
  onToggleTransactionsCollapsed: () => void;
}) {
  return (
    <div className="flex flex-1">
      <div className="flex w-56 shrink-0 flex-col gap-1 border-r border-gray-200 px-4 py-6">
        {SUB_NAV_ITEMS.map((item) => (
          <SubNavRow
            key={item}
            item={item}
            isActive={subNav === item}
            onClick={() => onSubNavChange(item)}
            collapsed={transactionsCollapsed}
            onToggleCollapse={onToggleTransactionsCollapsed}
          />
        ))}
      </div>

      {subNav === "Transactions" ? (
        transactionsCollapsed ? (
          <div className="flex flex-1 items-center justify-center bg-gray-50 py-24 text-sm text-gray-400">
            Transactions settings are collapsed. Click the arrow to expand them again.
          </div>
        ) : (
          <DataSettingsForm settings={settings} onChange={onSettingsChange} />
        )
      ) : (
        <TabPlaceholder label={subNav} />
      )}
    </div>
  );
}

function NotificationsTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  return (
    <SettingsSectionCard title="Notifications">
      <div className="max-w-2xl rounded-lg border border-gray-200 bg-white px-5">
        <ToggleRow
          title="New invoice created"
          description="Notify when a new invoice is created."
          checked={settings.notifyNewInvoice}
          onChange={(v) => onChange("notifyNewInvoice", v)}
        />
        <ToggleRow
          title="Payment received"
          description="Notify when a customer payment is recorded."
          checked={settings.notifyPaymentReceived}
          onChange={(v) => onChange("notifyPaymentReceived", v)}
        />
        <ToggleRow
          title="Invoice overdue"
          description="Notify when an invoice passes its due date unpaid."
          checked={settings.notifyOverdueInvoice}
          onChange={(v) => onChange("notifyOverdueInvoice", v)}
        />
        <ToggleRow
          title="Low cash book balance"
          description="Notify when a cash book balance drops below its warning threshold."
          checked={settings.notifyLowBalance}
          onChange={(v) => onChange("notifyLowBalance", v)}
        />
        <ToggleRow
          title="New bill received"
          description="Notify when a new supplier bill is recorded."
          checked={settings.notifyNewBill}
          onChange={(v) => onChange("notifyNewBill", v)}
        />
        <ToggleRow
          title="Bill due soon"
          description="Notify a few days before a supplier bill is due."
          checked={settings.notifyBillDue}
          onChange={(v) => onChange("notifyBillDue", v)}
        />
        <ToggleRow
          title="New member joined"
          description="Notify when someone accepts an invite to this business."
          checked={settings.notifyMemberJoined}
          onChange={(v) => onChange("notifyMemberJoined", v)}
        />
        <ToggleRow
          title="Also notify via SMS"
          description="Send an SMS copy of the notifications above, not just in-app."
          checked={settings.notifyViaSms}
          onChange={(v) => onChange("notifyViaSms", v)}
        />
      </div>
    </SettingsSectionCard>
  );
}

function BusinessTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const nameId = useId();
  const industryId = useId();
  const addressId = useId();
  const phoneId = useId();
  const emailId = useId();
  const taxId = useId();
  const fiscalId = useId();

  return (
    <SettingsSectionCard title="Business">
      <div className="grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5">
        <TextField id={nameId} label="Business name" value={settings.businessName} onChange={(v) => onChange("businessName", v)} />
        <TextField id={industryId} label="Industry" value={settings.businessIndustry} onChange={(v) => onChange("businessIndustry", v)} />
        <div className="col-span-2">
          <TextField id={addressId} label="Business address" value={settings.businessAddress} onChange={(v) => onChange("businessAddress", v)} placeholder="Street, city, postcode" />
        </div>
        <TextField id={phoneId} label="Phone" type="tel" value={settings.businessPhone} onChange={(v) => onChange("businessPhone", v)} placeholder="eg: 01700000000" />
        <TextField id={emailId} label="Email" type="email" value={settings.businessEmail} onChange={(v) => onChange("businessEmail", v)} />
        <TextField id={taxId} label="Business / tax ID" value={settings.businessTaxId} onChange={(v) => onChange("businessTaxId", v)} />
        <SelectField
          id={fiscalId}
          label="Fiscal year start"
          value={settings.fiscalYearStart}
          onChange={(v) => onChange("fiscalYearStart", v)}
          options={["January", "April", "July", "October"]}
        />
      </div>
    </SettingsSectionCard>
  );
}

function ContactsTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const prefixId = useId();
  const currencyId = useId();
  return (
    <SettingsSectionCard title="Contacts">
      <div className="max-w-2xl rounded-lg border border-gray-200 bg-white px-5">
        <ToggleRow
          title="Auto-generate contact numbers"
          description="New customers and suppliers get a sequential number automatically."
          checked={settings.contactAutoNumber}
          onChange={(v) => onChange("contactAutoNumber", v)}
        />
        <ToggleRow
          title="Require email address"
          description="Block saving a new contact until an email address is entered."
          checked={settings.contactRequireEmail}
          onChange={(v) => onChange("contactRequireEmail", v)}
        />
      </div>
      <div className="mt-5 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5">
        <TextField
          id={prefixId}
          label="Contact number prefix"
          value={settings.contactNumberPrefix}
          onChange={(v) => onChange("contactNumberPrefix", v)}
          placeholder="eg: CUS-"
        />
        <SelectField
          id={currencyId}
          label="Default currency for new contacts"
          value={settings.contactDefaultCurrency}
          onChange={(v) => onChange("contactDefaultCurrency", v)}
          options={["BDT", "USD", "EUR", "GBP", "INR"]}
        />
      </div>
    </SettingsSectionCard>
  );
}

function EmailTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const fromId = useId();
  const replyId = useId();
  const footerId = useId();
  return (
    <SettingsSectionCard title="Email">
      <div className="grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5">
        <TextField id={fromId} label="From name" value={settings.emailFromName} onChange={(v) => onChange("emailFromName", v)} />
        <TextField id={replyId} label="Reply-to email" type="email" value={settings.emailReplyTo} onChange={(v) => onChange("emailReplyTo", v)} />
      </div>
      <div className="mt-5 max-w-2xl rounded-lg border border-gray-200 bg-white px-5">
        <ToggleRow
          title="Automatically email new invoices"
          description="Send the invoice PDF to the customer's email as soon as it's created."
          checked={settings.emailAutoSendInvoice}
          onChange={(v) => onChange("emailAutoSendInvoice", v)}
        />
      </div>
      <div className="mt-5 max-w-2xl">
        <label htmlFor={footerId} className="flex flex-col gap-1.5 text-sm text-slate-700">
          Email footer
          <textarea
            id={footerId}
            value={settings.emailFooter}
            onChange={(e) => onChange("emailFooter", e.target.value)}
            rows={3}
            className="resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </label>
      </div>
    </SettingsSectionCard>
  );
}

function SmsTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const senderId = useId();
  return (
    <SettingsSectionCard title="Sms">
      <div className="max-w-2xl">
        <TextField id={senderId} label="Sender ID" value={settings.smsSenderId} onChange={(v) => onChange("smsSenderId", v)} placeholder="eg: FINANCCFY" />
      </div>
      <div className="mt-5 max-w-2xl rounded-lg border border-gray-200 bg-white px-5">
        <ToggleRow
          title="Send payment reminder SMS"
          description="Text customers automatically as their invoice due date approaches."
          checked={settings.smsAutoSendReminders}
          onChange={(v) => onChange("smsAutoSendReminders", v)}
        />
        <ToggleRow
          title="Send payment receipt SMS"
          description="Text customers a confirmation SMS when a payment is recorded."
          checked={settings.smsAutoSendReceipts}
          onChange={(v) => onChange("smsAutoSendReceipts", v)}
        />
      </div>
    </SettingsSectionCard>
  );
}

function DocCustomizationTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const colorId = useId();
  const prefixId = useId();
  const nextNoId = useId();
  const footerId = useId();
  return (
    <SettingsSectionCard title="Doc customization">
      <div className="max-w-2xl rounded-lg border border-gray-200 bg-white px-5">
        <ToggleRow
          title="Show business logo"
          description="Print the logo from Business settings on invoices, bills, and reports."
          checked={settings.docShowLogo}
          onChange={(v) => onChange("docShowLogo", v)}
        />
      </div>
      <div className="mt-5 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5">
        <TextField id={colorId} label="Primary color" type="color" value={settings.docPrimaryColor} onChange={(v) => onChange("docPrimaryColor", v)} />
        <TextField id={prefixId} label="Invoice number prefix" value={settings.docInvoicePrefix} onChange={(v) => onChange("docInvoicePrefix", v)} />
        <TextField
          id={nextNoId}
          label="Next invoice number"
          type="number"
          value={settings.docNextInvoiceNo}
          onChange={(v) => onChange("docNextInvoiceNo", Number(v) || 0)}
        />
      </div>
      <div className="mt-5 max-w-2xl">
        <label htmlFor={footerId} className="flex flex-col gap-1.5 text-sm text-slate-700">
          Document footer note
          <textarea
            id={footerId}
            value={settings.docFooterNote}
            onChange={(e) => onChange("docFooterNote", e.target.value)}
            rows={3}
            className="resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </label>
      </div>
      <div className="mt-5 max-w-2xl rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">Live preview</p>
        <div className="mt-2 flex items-center justify-between rounded-md border border-gray-200 bg-white p-3">
          <span className="font-bold" style={{ color: settings.docPrimaryColor }}>
            {settings.docShowLogo && (
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded bg-brand-100 text-[10px] text-brand-800 align-middle">
                MT
              </span>
            )}
            {settings.businessName || "Your business"}
          </span>
          <span className="text-sm text-slate-500">
            {settings.docInvoicePrefix}
            {settings.docNextInvoiceNo}
          </span>
        </div>
      </div>
    </SettingsSectionCard>
  );
}

function CurrencyModal({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (row: CurrencyRow) => void;
}) {
  const codeId = useId();
  const rateId = useId();
  const [code, setCode] = useState("");
  const [rate, setRate] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!code.trim()) {
      setError("Currency code is required.");
      return;
    }
    const rateNum = Number(rate);
    if (!rateNum || rateNum <= 0) {
      setError("Exchange rate must be greater than zero.");
      return;
    }
    onSave({ id: code.trim().toLowerCase(), code: code.trim().toUpperCase(), rate: rateNum });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Add currency</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">
          <TextField id={codeId} label="Currency code" value={code} onChange={setCode} placeholder="eg: USD" />
          <TextField id={rateId} label="Exchange rate (per 1 BDT)" type="number" value={rate} onChange={setRate} placeholder="eg: 0.0091" />
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function CurrencyTab({
  settings,
  onChange,
}: {
  settings: DataSettings;
  onChange: <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => void;
}) {
  const baseId = useId();
  const { items: currencies, setItems: setCurrencies } = useCurrenciesStore();
  const [showAdd, setShowAdd] = useState(false);
  const [deleting, setDeleting] = useState<CurrencyRow | null>(null);

  return (
    <SettingsSectionCard
      title="Currency"
      action={
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          Add currency
        </button>
      }
    >
      <div className="max-w-xs">
        <SelectField
          id={baseId}
          label="Base currency"
          value={settings.baseCurrency}
          onChange={(v) => onChange("baseCurrency", v)}
          options={currencies.map((c) => c.code)}
        />
      </div>

      <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full max-w-2xl border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Currency</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Rate (per 1 BDT)</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {currencies.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">
                  {c.code}
                  {c.code === settings.baseCurrency && <Pill tone="neutral">Base</Pill>}
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.rate}</td>
                <td className="px-4 py-3 text-right">
                  {c.code !== settings.baseCurrency && (
                    <RowActionsMenu actions={[{ label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(c) }]} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <CurrencyModal
          onCancel={() => setShowAdd(false)}
          onSave={(row) => {
            setCurrencies((prev) => (prev.some((c) => c.id === row.id) ? prev.map((c) => (c.id === row.id ? row : c)) : [...prev, row]));
            setShowAdd(false);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Remove ${deleting.code}?`}
          message="This currency will no longer be selectable for new contacts or transactions."
          confirmLabel="Remove"
          onConfirm={() => {
            setCurrencies((prev) => prev.filter((c) => c.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

function CashBooksSettingsTab() {
  const { cashBooks, updateCashBook } = useCashBooks();

  const toggleSetting = (slug: string | null, key: keyof CashBookSettings) => {
    const book = cashBooks.find((b) => b.slug === slug);
    if (!book) return;
    const current = book.settings ?? DEFAULT_CASH_BOOK_SETTINGS;
    updateCashBook(slug, { ...book, settings: { ...current, [key]: !current[key] } });
  };

  return (
    <SettingsSectionCard title="Cash books">
      <p className="max-w-2xl text-sm text-gray-400">
        Per-book permissions for the cash books already set up on the dashboard. Add or remove a cash book itself
        from the dashboard&apos;s branch books list.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        {cashBooks.map((book) => {
          const s = book.settings ?? DEFAULT_CASH_BOOK_SETTINGS;
          return (
            <div key={book.slug ?? "main"} className="rounded-lg border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
                  {book.initials}
                </span>
                <span className="text-sm font-bold text-slate-900">{book.name}</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 lg:grid-cols-2">
                <ToggleRow
                  title="Allow direct cash in"
                  checked={s.allowDirectCashIn}
                  onChange={() => toggleSetting(book.slug, "allowDirectCashIn")}
                />
                <ToggleRow
                  title="Allow creating sub-books"
                  checked={s.allowCreateSubBook}
                  onChange={() => toggleSetting(book.slug, "allowCreateSubBook")}
                />
                <ToggleRow
                  title="Allow cash-in requests"
                  checked={s.allowCashInRequest}
                  onChange={() => toggleSetting(book.slug, "allowCashInRequest")}
                />
                <ToggleRow
                  title="Require cash-out approval"
                  checked={s.enableCashOutApproval}
                  onChange={() => toggleSetting(book.slug, "enableCashOutApproval")}
                />
                <ToggleRow
                  title="Auto-accept requests"
                  checked={s.allowAutoAccept}
                  onChange={() => toggleSetting(book.slug, "allowAutoAccept")}
                />
              </div>
            </div>
          );
        })}
      </div>
    </SettingsSectionCard>
  );
}

const SEED_REMINDER_RULES: Rule[] = [
  { id: "reminder-1", name: "Upcoming due date", condition: "Invoice due in 3 days", action: "Send email reminder", active: true },
  { id: "reminder-2", name: "Overdue notice", condition: "Invoice overdue by 1 day", action: "Send SMS reminder", active: true },
  { id: "reminder-3", name: "Final notice", condition: "Invoice overdue by 14 days", action: "Send email + SMS reminder", active: false },
];

function ReminderTab() {
  return (
    <SettingsSectionCard title="Reminder">
      <RulesPanel seed={SEED_REMINDER_RULES} description="Automatically remind customers about upcoming or overdue invoices." />
    </SettingsSectionCard>
  );
}

/** Generic add/edit modal for the small name-based settings lists below
 * (Payment modes, Delivery methods) -- just a required name field. */
function SimpleNameModal({
  title,
  label,
  initial,
  onCancel,
  onSave,
}: {
  title: string;
  label: string;
  initial?: string;
  onCancel: () => void;
  onSave: (name: string) => void;
}) {
  const nameId = useId();
  const [name, setName] = useState(initial ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setError(`${label} is required.`);
      return;
    }
    onSave(name.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">
          <TextField id={nameId} label={label} value={name} onChange={setName} />
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

type PaymentMode = { id: string; name: string };
const INITIAL_PAYMENT_MODES: PaymentMode[] = [
  { id: "bank", name: "Bank" },
  { id: "cash", name: "Cash" },
  { id: "bkash", name: "bkash" },
];

function PaymentModesTab() {
  const [modes, setModes] = useState<PaymentMode[]>(INITIAL_PAYMENT_MODES);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<PaymentMode | null>(null);
  const [deleting, setDeleting] = useState<PaymentMode | null>(null);

  return (
    <SettingsSectionCard
      title="Payment modes"
      action={
        <button type="button" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Plus className="h-4 w-4" />
          New payment mode
        </button>
      }
    >
      <div className="max-w-2xl overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {modes.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-slate-700">{m.name}</td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(m) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(m) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {modes.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-8 text-center text-sm text-gray-400">
                  No payment modes yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd || editing) && (
        <SimpleNameModal
          title={editing ? "Edit payment mode" : "New payment mode"}
          label="Name"
          initial={editing?.name}
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          onSave={(name) => {
            setModes((prev) =>
              editing ? prev.map((m) => (m.id === editing.id ? { ...m, name } : m)) : [{ id: `mode-${Date.now()}`, name }, ...prev],
            );
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This payment mode will no longer be selectable for new transactions."
          confirmLabel="Delete"
          onConfirm={() => {
            setModes((prev) => prev.filter((m) => m.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

function DeliveryMethodsTab() {
  const { items: methods, setItems: setMethods } = useDeliveryMethodsStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);

  return (
    <SettingsSectionCard
      title="Delivery methods"
      action={
        <button type="button" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Plus className="h-4 w-4" />
          New delivery method
        </button>
      }
    >
      <p className="max-w-2xl text-sm text-gray-400">
        These are the same carriers offered when creating a shipment from Sales.
      </p>
      <div className="mt-5 max-w-2xl overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {methods.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-slate-700">{m.name}</td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(m) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(m) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {methods.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-8 text-center text-sm text-gray-400">
                  No delivery methods yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd || editing) && (
        <SimpleNameModal
          title={editing ? "Edit delivery method" : "New delivery method"}
          label="Name"
          initial={editing?.name}
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          onSave={(name) => {
            setMethods((prev) =>
              editing ? prev.map((m) => (m.id === editing.id ? { ...m, name } : m)) : [{ id: `dm-${Date.now()}`, name }, ...prev],
            );
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This delivery method will no longer be selectable when creating a shipment."
          confirmLabel="Delete"
          onConfirm={() => {
            setMethods((prev) => prev.filter((m) => m.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

type Category = { id: string; name: string; type: "Income" | "Expense" };
const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Receive payment", type: "Income" },
  { id: "cat-2", name: "DONATION", type: "Income" },
  { id: "cat-3", name: "Cash book advance", type: "Expense" },
  { id: "cat-4", name: "boosting expense", type: "Expense" },
];

function CategoryModal({
  initial,
  onCancel,
  onSave,
}: {
  initial?: Category;
  onCancel: () => void;
  onSave: (category: Category) => void;
}) {
  const nameId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<"Income" | "Expense">(initial?.type ?? "Income");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    onSave({ id: initial?.id ?? `cat-${Date.now()}`, name: name.trim(), type });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{initial ? "Edit category" : "New category"}</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">
          <TextField id={nameId} label="Name" value={name} onChange={setName} />
          <div className="flex flex-col gap-1.5 text-sm text-slate-700">
            Type
            <div className="inline-flex overflow-hidden rounded-md border border-gray-300">
              {(["Income", "Expense"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setType(option)}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    type === option ? "bg-brand-700 text-white" : "bg-white text-slate-700 hover:bg-gray-50"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function CategoriesTab() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  return (
    <SettingsSectionCard
      title="Categories"
      action={
        <button type="button" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Plus className="h-4 w-4" />
          New category
        </button>
      }
    >
      <div className="max-w-2xl overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Type</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-slate-700">{c.name}</td>
                <td className="px-4 py-3">
                  <Pill tone={c.type === "Income" ? "success" : "warning"}>{c.type}</Pill>
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(c) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(c) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-sm text-gray-400">
                  No categories yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd || editing) && (
        <CategoryModal
          initial={editing ?? undefined}
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          onSave={(category) => {
            setCategories((prev) => (prev.some((c) => c.id === category.id) ? prev.map((c) => (c.id === category.id ? category : c)) : [category, ...prev]));
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This category will no longer be selectable for new transactions."
          confirmLabel="Delete"
          onConfirm={() => {
            setCategories((prev) => prev.filter((c) => c.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

function TaxModal({
  initial,
  onCancel,
  onSave,
}: {
  initial?: TaxRate;
  onCancel: () => void;
  onSave: (tax: TaxRate) => void;
}) {
  const nameId = useId();
  const rateId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [rate, setRate] = useState(initial ? String(initial.rate) : "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Tax name is required.");
      return;
    }
    const rateNum = Number(rate);
    if (rate.trim() === "" || Number.isNaN(rateNum) || rateNum < 0) {
      setError("Enter a valid rate.");
      return;
    }
    onSave({ id: initial?.id ?? `tax-${Date.now()}`, name: name.trim(), rate: rateNum });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{initial ? "Edit tax" : "New tax"}</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">
          <TextField id={nameId} label="Name" value={name} onChange={setName} />
          <TextField id={rateId} label="Rate (%)" type="number" value={rate} onChange={setRate} />
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function TaxesTab() {
  const { items: taxes, setItems: setTaxes } = useTaxesStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<TaxRate | null>(null);
  const [deleting, setDeleting] = useState<TaxRate | null>(null);

  return (
    <SettingsSectionCard
      title="Taxes"
      action={
        <button type="button" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Plus className="h-4 w-4" />
          New tax
        </button>
      }
    >
      <div className="max-w-2xl overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Rate</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {taxes.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-slate-700">{t.name}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">{t.rate}%</td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(t) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(t) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {taxes.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-sm text-gray-400">
                  No taxes yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd || editing) && (
        <TaxModal
          initial={editing ?? undefined}
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          onSave={(tax) => {
            setTaxes((prev) => (prev.some((t) => t.id === tax.id) ? prev.map((t) => (t.id === tax.id ? tax : t)) : [tax, ...prev]));
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This tax will no longer be selectable for new transactions."
          confirmLabel="Delete"
          onConfirm={() => {
            setTaxes((prev) => prev.filter((t) => t.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

type PaymentTerm = { id: string; name: string; days: number };
const INITIAL_TERMS: PaymentTerm[] = [
  { id: "due-on-receipt", name: "Due on receipt", days: 0 },
  { id: "net-15", name: "Net 15", days: 15 },
  { id: "net-30", name: "Net 30", days: 30 },
  { id: "net-45", name: "Net 45", days: 45 },
];

function TermModal({
  initial,
  onCancel,
  onSave,
}: {
  initial?: PaymentTerm;
  onCancel: () => void;
  onSave: (term: PaymentTerm) => void;
}) {
  const nameId = useId();
  const daysId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [days, setDays] = useState(initial ? String(initial.days) : "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Term name is required.");
      return;
    }
    const daysNum = Number(days);
    if (days.trim() === "" || Number.isNaN(daysNum) || daysNum < 0) {
      setError("Enter a valid number of days.");
      return;
    }
    onSave({ id: initial?.id ?? `term-${Date.now()}`, name: name.trim(), days: daysNum });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{initial ? "Edit term" : "New term"}</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">
          <TextField id={nameId} label="Name" value={name} onChange={setName} placeholder="eg: Net 30" />
          <TextField id={daysId} label="Due in (days)" type="number" value={days} onChange={setDays} />
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function TermsTab() {
  const [terms, setTerms] = useState<PaymentTerm[]>(INITIAL_TERMS);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<PaymentTerm | null>(null);
  const [deleting, setDeleting] = useState<PaymentTerm | null>(null);

  return (
    <SettingsSectionCard
      title="Terms"
      action={
        <button type="button" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Plus className="h-4 w-4" />
          New term
        </button>
      }
    >
      <div className="max-w-2xl overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Due in</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {terms.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-slate-700">{t.name}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">{t.days === 0 ? "Immediately" : `${t.days} days`}</td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(t) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(t) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {terms.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-sm text-gray-400">
                  No payment terms yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd || editing) && (
        <TermModal
          initial={editing ?? undefined}
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          onSave={(term) => {
            setTerms((prev) => (prev.some((t) => t.id === term.id) ? prev.map((t) => (t.id === term.id ? term : t)) : [term, ...prev]));
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This payment term will no longer be selectable for new invoices."
          confirmLabel="Delete"
          onConfirm={() => {
            setTerms((prev) => prev.filter((t) => t.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

type Employee = { id: string; name: string; designation: string; mobile: string; email: string };

function EmployeeModal({
  initial,
  onCancel,
  onSave,
}: {
  initial?: Employee;
  onCancel: () => void;
  onSave: (employee: Employee) => void;
}) {
  const nameId = useId();
  const designationId = useId();
  const mobileId = useId();
  const emailId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [designation, setDesignation] = useState(initial?.designation ?? "");
  const [mobile, setMobile] = useState(initial?.mobile ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Employee name is required.");
      return;
    }
    onSave({
      id: initial?.id ?? `emp-${Date.now()}`,
      name: name.trim(),
      designation: designation.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{initial ? "Edit employee" : "New employee"}</h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 px-6 py-5">
          <div className="col-span-2">
            <TextField id={nameId} label="Name" value={name} onChange={setName} />
          </div>
          <div className="col-span-2">
            <TextField id={designationId} label="Designation" value={designation} onChange={setDesignation} placeholder="eg: Sales Executive" />
          </div>
          <TextField id={mobileId} label="Mobile" type="tel" value={mobile} onChange={setMobile} />
          <TextField id={emailId} label="Email" type="email" value={email} onChange={setEmail} />
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function EmployeesTab() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);

  return (
    <SettingsSectionCard
      title="Employees"
      action={
        <button type="button" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
          <Plus className="h-4 w-4" />
          New employee
        </button>
      }
    >
      <div className="max-w-3xl overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Designation</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Mobile</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Email</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {employees.map((e) => (
              <tr key={e.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">{e.name}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{e.designation || "—"}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{e.mobile || "—"}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{e.email || "—"}</td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(e) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(e) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                  No employees added yet. This is separate from Members -- Employees tracks who expenses and
                  deliveries can be attributed to, not who can log in.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd || editing) && (
        <EmployeeModal
          initial={editing ?? undefined}
          onCancel={() => {
            setShowAdd(false);
            setEditing(null);
          }}
          onSave={(employee) => {
            setEmployees((prev) =>
              prev.some((e) => e.id === employee.id) ? prev.map((e) => (e.id === employee.id ? employee : e)) : [employee, ...prev],
            );
            setShowAdd(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Remove ${deleting.name}?`}
          message="This employee record will be permanently removed."
          confirmLabel="Remove"
          onConfirm={() => {
            setEmployees((prev) => prev.filter((e) => e.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </SettingsSectionCard>
  );
}

export default function SettingsPage() {
  const [topTab, setTopTab] = useState<TopTab>("General");
  const [subNav, setSubNav] = useState<SubNavItem>("Transactions");
  const [transactionsCollapsed, setTransactionsCollapsed] = useState(false);
  const [settings, setSettings] = useState<DataSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  // Hydrate from localStorage once mounted on the client: state starts as
  // DEFAULT_SETTINGS so server and first client render match exactly, then this
  // effect synchronizes with the external localStorage store right after mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from a browser-only store, not derivable at render time without risking a hydration mismatch.
    setSettings(loadStoredSettings());
  }, []);

  useEffect(() => {
    if (!saved) return;
    const timeout = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(timeout);
  }, [saved]);

  const updateSetting = <K extends keyof DataSettings>(key: K, value: DataSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    }
    setSaved(true);
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="shrink-0 px-8 pt-6 pb-5">
        <h1 className="text-2xl font-bold text-brand-700">Settings</h1>
      </div>

      <div className="flex h-11 shrink-0 items-stretch gap-6 overflow-x-auto border-b border-gray-200 px-8">
        {TOP_TABS.map((tab) => {
          const isActive = topTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setTopTab(tab)}
              className={`relative shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${
                isActive ? "text-brand-700" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab}
              {isActive && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-700" />}
            </button>
          );
        })}
      </div>

      {topTab === "General" ? (
        <GeneralTab
          subNav={subNav}
          onSubNavChange={setSubNav}
          settings={settings}
          onSettingsChange={updateSetting}
          transactionsCollapsed={transactionsCollapsed}
          onToggleTransactionsCollapsed={() => setTransactionsCollapsed((v) => !v)}
        />
      ) : topTab === "Notifications" ? (
        <NotificationsTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Business" ? (
        <BusinessTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Cash books" ? (
        <CashBooksSettingsTab />
      ) : topTab === "Contacts" ? (
        <ContactsTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Categories" ? (
        <CategoriesTab />
      ) : topTab === "Payment modes" ? (
        <PaymentModesTab />
      ) : topTab === "Taxes" ? (
        <TaxesTab />
      ) : topTab === "Terms" ? (
        <TermsTab />
      ) : topTab === "Email" ? (
        <EmailTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Sms" ? (
        <SmsTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Reminder" ? (
        <ReminderTab />
      ) : topTab === "Doc customization" ? (
        <DocCustomizationTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Currency" ? (
        <CurrencyTab settings={settings} onChange={updateSetting} />
      ) : topTab === "Delivery methods" ? (
        <DeliveryMethodsTab />
      ) : topTab === "Employees" ? (
        <EmployeesTab />
      ) : (
        <TabPlaceholder label={topTab} />
      )}

      <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-[#e7edf0] px-8 py-4">
        <span
          aria-live="polite"
          className={`flex items-center gap-1.5 text-sm font-medium text-emerald-600 transition-opacity duration-500 ${
            saved ? "opacity-100" : "opacity-0"
          }`}
        >
          <Check className="h-4 w-4" />
          Saved
        </span>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-800"
        >
          Save
        </button>
      </div>
    </div>
  );
}
