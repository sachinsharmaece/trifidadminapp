/* GENERATED from the reference's prisma/schema.prisma by tools/port/prisma2types.py (server), copied for the browser. Do not edit by hand. */
/**
 * Stands in for the reference's generated Prisma client module ("@/lib/generated/prisma/client"): the enums
 * (as Prisma exports them: an object of values plus a type), one type per model (its own columns), and the
 * `Prisma` names the reference code uses in types. Query shapes are left open (`any`): the data layer in
 * ./prisma.ts checks them at run time.
 */
// In the browser there is no database client: only the names the reference uses in types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PrismaClient = any;

export const Role = { ADMIN: 'ADMIN', PURCHASE: 'PURCHASE', SALES: 'SALES', LOGISTICS: 'LOGISTICS', ACCOUNTS: 'ACCOUNTS', CONTROLLER: 'CONTROLLER', FOUNDER: 'FOUNDER' } as const;
export type Role = (typeof Role)[keyof typeof Role];
export const BaseUnit = { LTR: 'LTR', KG: 'KG', PC: 'PC', GM: 'GM', ML: 'ML' } as const;
export type BaseUnit = (typeof BaseUnit)[keyof typeof BaseUnit];
export const SkuClass = { A: 'A', B: 'B', C: 'C' } as const;
export type SkuClass = (typeof SkuClass)[keyof typeof SkuClass];
export const ProductCategory = { PESTICIDE: 'PESTICIDE', FERTILIZER: 'FERTILIZER', SEED: 'SEED', OTHER: 'OTHER' } as const;
export type ProductCategory = (typeof ProductCategory)[keyof typeof ProductCategory];
export const BuyerTier = { TRADER: 'TRADER', DISTRIBUTOR: 'DISTRIBUTOR', WHOLESALER: 'WHOLESALER', RETAILER: 'RETAILER' } as const;
export type BuyerTier = (typeof BuyerTier)[keyof typeof BuyerTier];
export const TradePosition = { DISTRIBUTOR: 'DISTRIBUTOR', WHOLESALER: 'WHOLESALER', RETAILER: 'RETAILER' } as const;
export type TradePosition = (typeof TradePosition)[keyof typeof TradePosition];
export const ListingStatus = { ACTIVE: 'ACTIVE', PAUSED: 'PAUSED', EXPIRED: 'EXPIRED' } as const;
export type ListingStatus = (typeof ListingStatus)[keyof typeof ListingStatus];
export const ListingRateType = { FOR: 'FOR', EX: 'EX' } as const;
export type ListingRateType = (typeof ListingRateType)[keyof typeof ListingRateType];
export const ExpiryBand = { M6_TO_9: 'M6_TO_9', M9_TO_12: 'M9_TO_12', M12_PLUS: 'M12_PLUS' } as const;
export type ExpiryBand = (typeof ExpiryBand)[keyof typeof ExpiryBand];
export const Provenance = { OWN_STOCK: 'OWN_STOCK', SOURCED: 'SOURCED' } as const;
export type Provenance = (typeof Provenance)[keyof typeof Provenance];
export const SellerTier = { NEW: 'NEW', VERIFIED: 'VERIFIED', TRUSTED: 'TRUSTED' } as const;
export type SellerTier = (typeof SellerTier)[keyof typeof SellerTier];
export const AutoOffReason = { SOLD_ELSEWHERE: 'SOLD_ELSEWHERE', STOCK_SHORT: 'STOCK_SHORT', RATE_CHANGING: 'RATE_CHANGING', OTHER: 'OTHER', AUTO_EMPTY: 'AUTO_EMPTY', AUTO_RATE: 'AUTO_RATE', AUTO_EXPIRED: 'AUTO_EXPIRED' } as const;
export type AutoOffReason = (typeof AutoOffReason)[keyof typeof AutoOffReason];
export const PurchaseOrderType = { TRADE: 'TRADE', STOCK: 'STOCK' } as const;
export type PurchaseOrderType = (typeof PurchaseOrderType)[keyof typeof PurchaseOrderType];
export const PurchaseOrderStatus = { PENDING_APPROVAL: 'PENDING_APPROVAL', ISSUED: 'ISSUED' } as const;
export type PurchaseOrderStatus = (typeof PurchaseOrderStatus)[keyof typeof PurchaseOrderStatus];
export const PayMode = { PAY_FIRST: 'PAY_FIRST', CREDIT: 'CREDIT' } as const;
export type PayMode = (typeof PayMode)[keyof typeof PayMode];
export const CreditLineStatus = { ACTIVE: 'ACTIVE', SUSPENDED: 'SUSPENDED' } as const;
export type CreditLineStatus = (typeof CreditLineStatus)[keyof typeof CreditLineStatus];
export const CreditSuspendReason = { MANUAL: 'MANUAL', UNUSED: 'UNUSED' } as const;
export type CreditSuspendReason = (typeof CreditSuspendReason)[keyof typeof CreditSuspendReason];
export const CreditRequestRoute = { TM: 'TM', CONTROLLER: 'CONTROLLER', ADMIN_CONTROLLER: 'ADMIN_CONTROLLER' } as const;
export type CreditRequestRoute = (typeof CreditRequestRoute)[keyof typeof CreditRequestRoute];
export const CreditRequestStatus = { OPEN: 'OPEN', APPROVED: 'APPROVED', REJECTED: 'REJECTED' } as const;
export type CreditRequestStatus = (typeof CreditRequestStatus)[keyof typeof CreditRequestStatus];
export const CreditEditKind = { REDUCE: 'REDUCE', SUSPEND: 'SUSPEND', RESUME: 'RESUME', DAYS: 'DAYS', CHEQUE: 'CHEQUE' } as const;
export type CreditEditKind = (typeof CreditEditKind)[keyof typeof CreditEditKind];
export const CreditEditStatus = { PENDING: 'PENDING', APPLIED: 'APPLIED', REJECTED: 'REJECTED' } as const;
export type CreditEditStatus = (typeof CreditEditStatus)[keyof typeof CreditEditStatus];
export const PaymentReminderKind = { BEFORE: 'BEFORE', ON_DUE: 'ON_DUE', AFTER: 'AFTER' } as const;
export type PaymentReminderKind = (typeof PaymentReminderKind)[keyof typeof PaymentReminderKind];
export const PaymentReminderStatus = { QUEUED: 'QUEUED', SENT: 'SENT', FAILED: 'FAILED', CANCELLED: 'CANCELLED' } as const;
export type PaymentReminderStatus = (typeof PaymentReminderStatus)[keyof typeof PaymentReminderStatus];
export const AskStatus = { OPEN: 'OPEN', MATCHED: 'MATCHED', CONFIRMED: 'CONFIRMED', REQUOTED: 'REQUOTED', DECLINED: 'DECLINED', CLOSED: 'CLOSED' } as const;
export type AskStatus = (typeof AskStatus)[keyof typeof AskStatus];
export const DemandReasonCode = { RATE_ABOVE_MARKET: 'RATE_ABOVE_MARKET', NO_STOCK_LISTED: 'NO_STOCK_LISTED', CONDITION_MISMATCH: 'CONDITION_MISMATCH', OTHER: 'OTHER' } as const;
export type DemandReasonCode = (typeof DemandReasonCode)[keyof typeof DemandReasonCode];
export const CallOutcome = { QUOTED: 'QUOTED', NO_STOCK: 'NO_STOCK', PRICE_OBJECTION: 'PRICE_OBJECTION', ASKED_FOR_RATE: 'ASKED_FOR_RATE', WANTS_IT: 'WANTS_IT', CALLBACK_LATER: 'CALLBACK_LATER', NOT_INTERESTED: 'NOT_INTERESTED', ALREADY_HOLDS_STOCK: 'ALREADY_HOLDS_STOCK', BUYS_DIRECT: 'BUYS_DIRECT', NO_ANSWER: 'NO_ANSWER', WRONG_NUMBER: 'WRONG_NUMBER' } as const;
export type CallOutcome = (typeof CallOutcome)[keyof typeof CallOutcome];
export const ConfirmationSource = { ASK: 'ASK', LISTING_TAKE: 'LISTING_TAKE' } as const;
export type ConfirmationSource = (typeof ConfirmationSource)[keyof typeof ConfirmationSource];
export const ConfirmationStatus = { PENDING: 'PENDING', CONFIRMED: 'CONFIRMED', REQUOTED: 'REQUOTED', DECLINED: 'DECLINED' } as const;
export type ConfirmationStatus = (typeof ConfirmationStatus)[keyof typeof ConfirmationStatus];
export const StaffPosition = { JR_SALES_EXECUTIVE: 'JR_SALES_EXECUTIVE', SR_SALES_EXECUTIVE: 'SR_SALES_EXECUTIVE', TM: 'TM', JR_PURCHASE_EXECUTIVE: 'JR_PURCHASE_EXECUTIVE', SR_PURCHASE_EXECUTIVE: 'SR_PURCHASE_EXECUTIVE', TM_PURCHASE: 'TM_PURCHASE', JR_ACCOUNTANT: 'JR_ACCOUNTANT', ACCOUNTANT: 'ACCOUNTANT', FIELD_EXECUTIVE: 'FIELD_EXECUTIVE', LOGISTICS_HEAD: 'LOGISTICS_HEAD' } as const;
export type StaffPosition = (typeof StaffPosition)[keyof typeof StaffPosition];
export const VehicleOwnerStatus = { ACTIVE: 'ACTIVE', INACTIVE: 'INACTIVE' } as const;
export type VehicleOwnerStatus = (typeof VehicleOwnerStatus)[keyof typeof VehicleOwnerStatus];
export const TripStatus = { PLANNED: 'PLANNED', OUT: 'OUT', CLOSED: 'CLOSED' } as const;
export type TripStatus = (typeof TripStatus)[keyof typeof TripStatus];
export const SkuMarginCellStatus = { DRAFT: 'DRAFT', PENDING: 'PENDING', ACTIVE: 'ACTIVE', REJECTED: 'REJECTED' } as const;
export type SkuMarginCellStatus = (typeof SkuMarginCellStatus)[keyof typeof SkuMarginCellStatus];
export const MarginSource = { PARENT: 'PARENT', SKU: 'SKU' } as const;
export type MarginSource = (typeof MarginSource)[keyof typeof MarginSource];
export const SellLeadSource = { SALES_PUSH: 'SALES_PUSH', PURCHASE_MANUAL: 'PURCHASE_MANUAL' } as const;
export type SellLeadSource = (typeof SellLeadSource)[keyof typeof SellLeadSource];
export const SellLeadStatus = { NEW: 'NEW', CLAIMED: 'CLAIMED', CONTACTED: 'CONTACTED', ACCEPTED: 'ACCEPTED', ONBOARDED: 'ONBOARDED', REJECTED: 'REJECTED', ALREADY_SELLER: 'ALREADY_SELLER' } as const;
export type SellLeadStatus = (typeof SellLeadStatus)[keyof typeof SellLeadStatus];
export const SalesOrderStatus = { AWAITING_PAYMENT: 'AWAITING_PAYMENT', PAID: 'PAID', CANCELLED: 'CANCELLED' } as const;
export type SalesOrderStatus = (typeof SalesOrderStatus)[keyof typeof SalesOrderStatus];
export const FreightTerms = { PAID: 'PAID', TO_PAY: 'TO_PAY' } as const;
export type FreightTerms = (typeof FreightTerms)[keyof typeof FreightTerms];
export const DispatchMode = { TRANSPORT: 'TRANSPORT', BUS: 'BUS' } as const;
export type DispatchMode = (typeof DispatchMode)[keyof typeof DispatchMode];
export const ReceiptStatus = { UNPOSTED: 'UNPOSTED', POSTED: 'POSTED' } as const;
export type ReceiptStatus = (typeof ReceiptStatus)[keyof typeof ReceiptStatus];
export const BankBookDirection = { IN: 'IN', OUT: 'OUT' } as const;
export type BankBookDirection = (typeof BankBookDirection)[keyof typeof BankBookDirection];
export const PayoutBatchStatus = { DRAFT: 'DRAFT', RELEASED: 'RELEASED', DONE: 'DONE' } as const;
export type PayoutBatchStatus = (typeof PayoutBatchStatus)[keyof typeof PayoutBatchStatus];
export const PayoutLineType = { PAYOUT: 'PAYOUT', REFUND: 'REFUND' } as const;
export type PayoutLineType = (typeof PayoutLineType)[keyof typeof PayoutLineType];
export const InspectionRejectionCode = { EXTERNAL_DAMAGE: 'EXTERNAL_DAMAGE', LEAKAGE: 'LEAKAGE' } as const;
export type InspectionRejectionCode = (typeof InspectionRejectionCode)[keyof typeof InspectionRejectionCode];
export const GoodsInSource = { ARRIVAL: 'ARRIVAL', LEGACY_BACKFILL: 'LEGACY_BACKFILL' } as const;
export type GoodsInSource = (typeof GoodsInSource)[keyof typeof GoodsInSource];
export const ReturnNoteType = { REJECTED: 'REJECTED', EXCESS: 'EXCESS' } as const;
export type ReturnNoteType = (typeof ReturnNoteType)[keyof typeof ReturnNoteType];
export const ReturnNoteState = { OPEN: 'OPEN', CLOSED: 'CLOSED' } as const;
export type ReturnNoteState = (typeof ReturnNoteState)[keyof typeof ReturnNoteState];
export const SellerFailureKind = { DOCK_REJECTED: 'DOCK_REJECTED', LOST_IN_TRANSIT: 'LOST_IN_TRANSIT' } as const;
export type SellerFailureKind = (typeof SellerFailureKind)[keyof typeof SellerFailureKind];
export const DisputeCategory = { DAMAGE_ON_ARRIVAL: 'DAMAGE_ON_ARRIVAL', SHORTAGE: 'SHORTAGE', WRONG_ITEM: 'WRONG_ITEM', QUALITY_COMPLAINT: 'QUALITY_COMPLAINT', OTHER: 'OTHER' } as const;
export type DisputeCategory = (typeof DisputeCategory)[keyof typeof DisputeCategory];
export const RejectionReason = { DAMAGED: 'DAMAGED', LEAKING: 'LEAKING', SHORT_EXPIRY: 'SHORT_EXPIRY', BATCH_MISMATCH: 'BATCH_MISMATCH', EXPIRY_MISMATCH: 'EXPIRY_MISMATCH', OTHER: 'OTHER' } as const;
export type RejectionReason = (typeof RejectionReason)[keyof typeof RejectionReason];
export const BuyerFunnelStage = { B1_VIEWING: 'B1_VIEWING', B2_INQUIRY: 'B2_INQUIRY', B3_PENDING_SELLER: 'B3_PENDING_SELLER', B4_SEND_CONFIRMATION: 'B4_SEND_CONFIRMATION', B5_BUYERS_CALL: 'B5_BUYERS_CALL', B6_ORDER_CONFIRMED: 'B6_ORDER_CONFIRMED', B7_PAID: 'B7_PAID', B8_BILLED: 'B8_BILLED', B9_DISPATCH: 'B9_DISPATCH', B10_DELIVERED: 'B10_DELIVERED', B11_COMPLAINTS: 'B11_COMPLAINTS', X_LEAKAGE: 'X_LEAKAGE' } as const;
export type BuyerFunnelStage = (typeof BuyerFunnelStage)[keyof typeof BuyerFunnelStage];
export const SellerFunnelStage = { S0_DEMAND: 'S0_DEMAND', S1_CONFIRMATION: 'S1_CONFIRMATION', S2_HOLD: 'S2_HOLD', S3_PO: 'S3_PO', S4_BILLED: 'S4_BILLED', S5_DISPATCHED: 'S5_DISPATCHED', S5_DOCK_REJECTED: 'S5_DOCK_REJECTED', S6_PAYMENT: 'S6_PAYMENT', S6_CLOSED: 'S6_CLOSED' } as const;
export type SellerFunnelStage = (typeof SellerFunnelStage)[keyof typeof SellerFunnelStage];
export const DemandSource = { LISTED: 'LISTED', NOT_LISTED: 'NOT_LISTED' } as const;
export type DemandSource = (typeof DemandSource)[keyof typeof DemandSource];
export const DispatchModeFunnel = { BUS: 'BUS', TRANSPORT: 'TRANSPORT', DEPOT: 'DEPOT' } as const;
export type DispatchModeFunnel = (typeof DispatchModeFunnel)[keyof typeof DispatchModeFunnel];
export const PartyType = { BUYER: 'BUYER', SELLER: 'SELLER' } as const;
export type PartyType = (typeof PartyType)[keyof typeof PartyType];
export const HoldingKind = { LEAD: 'LEAD', CLAIM: 'CLAIM', BOOK: 'BOOK' } as const;
export type HoldingKind = (typeof HoldingKind)[keyof typeof HoldingKind];
export const HoldingVia = { INTAKE: 'INTAKE', OWN_CALL: 'OWN_CALL', POOL_CLAIM: 'POOL_CLAIM', DESK_ASSIGN: 'DESK_ASSIGN', GO_LIVE: 'GO_LIVE', CONVERSION: 'CONVERSION' } as const;
export type HoldingVia = (typeof HoldingVia)[keyof typeof HoldingVia];
export const IntakeSource = { META: 'META', FA: 'FA', APP: 'APP', CALL: 'CALL', STAFF: 'STAFF', IMPORT: 'IMPORT' } as const;
export type IntakeSource = (typeof IntakeSource)[keyof typeof IntakeSource];
export const HoldingEnd = { ORDERED: 'ORDERED', BILLED: 'BILLED', RELEASED: 'RELEASED' } as const;
export type HoldingEnd = (typeof HoldingEnd)[keyof typeof HoldingEnd];
export const VoucherType = { RECEIPT: 'RECEIPT', SALES: 'SALES', PURCHASE: 'PURCHASE', PAYMENT: 'PAYMENT', JOURNAL: 'JOURNAL', REVERSAL: 'REVERSAL' } as const;
export type VoucherType = (typeof VoucherType)[keyof typeof VoucherType];
export const VoucherStatus = { PENDING_APPROVAL: 'PENDING_APPROVAL', POSTED: 'POSTED' } as const;
export type VoucherStatus = (typeof VoucherStatus)[keyof typeof VoucherStatus];
export const LedgerNature = { ASSET: 'ASSET', LIABILITY: 'LIABILITY', INCOME: 'INCOME', EXPENSE: 'EXPENSE', EQUITY: 'EQUITY' } as const;
export type LedgerNature = (typeof LedgerNature)[keyof typeof LedgerNature];
export const LedgerSide = { DR: 'DR', CR: 'CR' } as const;
export type LedgerSide = (typeof LedgerSide)[keyof typeof LedgerSide];
export const PartySide = { BUYER: 'BUYER', SELLER: 'SELLER' } as const;
export type PartySide = (typeof PartySide)[keyof typeof PartySide];
export const AdjustType = { SO: 'SO', OLD_BALANCE: 'OLD_BALANCE', ON_ACCOUNT: 'ON_ACCOUNT' } as const;
export type AdjustType = (typeof AdjustType)[keyof typeof AdjustType];

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  createdAt: Date;
  position: StaffPosition | null;
  reportsToId: string | null;
  workingAreaId: string | null;
  mustChangePassword: boolean;
  receivingLeads: boolean;
}
export interface StaffPositionHistory {
  id: string;
  staffId: string;
  position: StaffPosition;
  reportsToId: string | null;
  workingAreaId: string | null;
  effectiveFromPeriod: string;
  effectiveToPeriod: string | null;
  setByUserId: string;
  setAt: Date;
}
export interface VehicleOwner {
  id: string;
  name: string;
  mobile: string;
  vehicleNumber: string;
  vehicleType: string;
  capacity: string | null;
  homeAreaId: string | null;
  createdByUserId: string;
  status: VehicleOwnerStatus;
  createdAt: Date;
  seatingArea: string | null;
  aadhaarEnc: string | null;
  aadhaarLast4: string | null;
  licenceNo: string | null;
  driverPhotoFileId: string | null;
  vehiclePhotoFileId: string | null;
}
export interface Transporter {
  id: string;
  name: string;
  isActive: boolean;
}
export interface Trip {
  id: string;
  code: string;
  plannedDate: Date;
  vehicleOwnerId: string;
  status: TripStatus;
  checkedOutAt: Date | null;
  checkedOutByUserId: string | null;
  whatsappText: string | null;
  closedAt: Date | null;
  createdByUserId: string;
  createdAt: Date;
}
export interface TripBill {
  id: string;
  tripId: string;
  margBillId: string;
  salesOrderId: string;
  transporterId: string | null;
  bookWithBus: boolean;
  podRef: string | null;
  podDate: Date | null;
  podPhotoFileId: string | null;
  podAt: Date | null;
  podByUserId: string | null;
}
export interface Company {
  id: string;
  name: string;
  gstin: string;
  address: string;
  bankAccountNumber: string;
  ifsc: string;
  updatedAt: Date;
}
export interface Manufacturer {
  id: string;
  name: string;
  createdAt: Date;
}
export interface Technical {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
}
export interface HsnMaster {
  id: string;
  code: string;
  description: string | null;
  gstBp: number;
  createdAt: Date;
}
export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  manufacturerId: string;
  technicalId: string;
  hsnMasterId: string;
  taxBp: number;
  createdAt: Date;
}
export interface PackSize {
  id: string;
  productId: string;
  label: string;
  baseUnit: BaseUnit;
  size: number;
  createdAt: Date;
}
export interface Sku {
  id: string;
  productId: string;
  packLabel: string;
  baseUnit: BaseUnit;
  packSize: number;
  unitsPerBox: number;
  class: SkuClass;
  createdAt: Date;
}
export interface MarginMatrixCell {
  id: string;
  skuClass: SkuClass;
  buyerTier: BuyerTier;
  marginBp: number;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  createdAt: Date;
}
export interface SkuMarginCell {
  id: string;
  skuId: string;
  buyerTier: BuyerTier;
  marginPaisePerUnit: number;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  status: SkuMarginCellStatus;
  proposedByUserId: string;
  decidedByUserId: string | null;
  decidedAt: Date | null;
  rejectReason: string | null;
  createdAt: Date;
}
export interface SellLead {
  id: string;
  firmId: string;
  skuId: string | null;
  productText: string;
  approxQty: number | null;
  qtyUnit: string | null;
  expectedRatePaisePerUnit: number | null;
  note: string | null;
  source: SellLeadSource;
  pushedByUserId: string;
  status: SellLeadStatus;
  ownerUserId: string | null;
  rejectCode: string | null;
  rejectNote: string | null;
  sellerId: string | null;
  createdAt: Date;
  dueAt: Date;
  firstActionAt: Date | null;
  closedAt: Date | null;
}
export interface SellLeadEvent {
  id: string;
  leadId: string;
  at: Date;
  byUserId: string;
  kind: string;
  fromStatus: string | null;
  toStatus: string | null;
  note: string | null;
}
export interface Tehsil {
  id: string;
  state: string;
  district: string;
  name: string;
  createdAt: Date;
}
export interface Pincode {
  id: string;
  tehsilId: string;
  code: string;
}
export interface Seller {
  id: string;
  name: string;
  gstin: string;
  mobile: string;
  bankAccountNumber: string;
  ifsc: string;
  tehsilId: string;
  dispatchCutoffTime: string;
  isHouse: boolean;
  tier: SellerTier;
  acquiredByUserId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface SellerManufacturer {
  id: string;
  sellerId: string;
  manufacturerId: string;
  createdAt: Date;
}
export interface Listing {
  id: string;
  sellerId: string;
  skuId: string;
  ratePaisePerUnit: number;
  rateType: ListingRateType;
  exRatePaisePerUnit: number | null;
  colPaisePerBox: number | null;
  expiryBand: ExpiryBand;
  moqBoxes: number;
  provenance: Provenance;
  quantityBoxes: number;
  status: ListingStatus;
  allIndia: boolean;
  createdAt: Date;
  expiresAt: Date;
  autoConfirm: boolean;
  autoBoxesSet: number | null;
  autoBoxesLeft: number;
  autoOnByUserId: string | null;
  autoOnAt: Date | null;
  autoOffReason: AutoOffReason | null;
  autoOffNote: string | null;
  autoOffByUserId: string | null;
  autoOffAt: Date | null;
}
export interface ListingTehsilScope {
  id: string;
  listingId: string;
  tehsilId: string;
}
export interface Buyer {
  id: string;
  name: string;
  personName: string;
  gstin: string | null;
  mobile: string;
  alternateMobile: string | null;
  tehsilId: string;
  village: string | null;
  address: string;
  tradePosition: TradePosition;
  traderFlag: boolean;
  deliveryLocation: string;
  rateTier: BuyerTier;
  classifiedAt: Date | null;
  acquiredByUserId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface BuyerManufacturer {
  id: string;
  buyerId: string;
  manufacturerId: string;
  createdAt: Date;
}
export interface Ask {
  id: string;
  humanCode: string;
  buyerId: string;
  productId: string;
  skuId: string | null;
  quantity: number;
  reasonCode: DemandReasonCode | null;
  conditionNote: string | null;
  status: AskStatus;
  createdAt: Date;
  updatedAt: Date;
}
export interface CallLog {
  id: string;
  buyerId: string;
  productId: string | null;
  skuId: string | null;
  outcome: CallOutcome;
  note: string | null;
  byUserId: string;
  createdAt: Date;
}
export interface SellerConfirmation {
  id: string;
  sellerId: string;
  buyerId: string;
  listingId: string | null;
  askId: string | null;
  source: ConfirmationSource;
  status: ConfirmationStatus;
  quantityBoxes: number;
  confirmedBoxes: number | null;
  confirmedExpiryMonth: string | null;
  batchNumber: string | null;
  fromMyStock: boolean;
  paymentWindowDeadline: Date | null;
  sellerLockDeadline: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface SalesOrder {
  id: string;
  humanNumber: string;
  buyerId: string;
  status: SalesOrderStatus;
  deliveryLocation: string;
  interState: boolean;
  insuranceElected: boolean;
  insuranceDeclineReason: string | null;
  totalPaise: number;
  paymentWindowDeadline: Date;
  cancelledAt: Date | null;
  cancelReason: string | null;
  createdByUserId: string;
  createdAt: Date;
  deliveryConfirmedAt: Date | null;
  deliveryConfirmedBy: string | null;
}
export interface SalesOrderLine {
  id: string;
  salesOrderId: string;
  confirmationId: string;
  sellerId: string;
  skuId: string;
  boxes: number;
  tierAtOrder: BuyerTier;
  classAtOrder: SkuClass;
  marginBpAtOrder: number;
  marginMatrixCellIdAtOrder: string | null;
  marginSourceAtOrder: MarginSource | null;
  skuMarginCellIdAtOrder: string | null;
  marginPaisePerUnitAtOrder: number | null;
  landedPaisePerUnitAtOrder: number | null;
  sellerNetPaisePerUnitAtOrder: number;
  ratePaisePerUnitAtOrder: number;
  unitsPerBoxAtOrder: number;
  boxValuePaiseAtOrder: number;
}
export interface PurchaseOrder {
  id: string;
  humanNumber: string;
  salesOrderId: string | null;
  type: PurchaseOrderType;
  status: PurchaseOrderStatus;
  createdByUserId: string | null;
  approvedByUserId: string | null;
  approvedAt: Date | null;
  sellerId: string;
  dispatchDueDate: Date;
  hold: boolean;
  holdReason: string | null;
  createdAt: Date;
  leg1Mode: DispatchMode | null;
  leg1TransporterName: string | null;
  leg1LrNumber: string | null;
  leg1BusNumber: string | null;
  leg1DriverName: string | null;
  leg1DriverMobile: string | null;
  leg1DispatchedAt: Date | null;
  leg1FreightTerms: FreightTerms | null;
  leg1FreightAmountPaise: number | null;
  goodsInAt: Date | null;
  goodsInSource: GoodsInSource | null;
  casesReceived: number | null;
  arrivedAt: Date | null;
  casesCountedAtArrival: number | null;
  sellerBillWithGoods: boolean | null;
  arrivalPhotoFileId: string | null;
  arrivalByUserId: string | null;
  sellerBillAt: Date | null;
  sellerBillNumber: string | null;
  sellerBillAmountPaise: number | null;
  leg2Mode: DispatchMode | null;
  leg2TransporterName: string | null;
  leg2LrNumber: string | null;
  leg2BusNumber: string | null;
  leg2DriverName: string | null;
  leg2DriverMobile: string | null;
  leg2DispatchedAt: Date | null;
  deliveryWindowDeadline: Date | null;
  paidAt: Date | null;
}
export interface PurchaseOrderLine {
  id: string;
  purchaseOrderId: string;
  skuId: string;
  sellerNetPaisePerUnit: number;
  unitsPerBoxAtOrder: number;
  boxes: number;
  batchDeclared: string | null;
  expiryDeclared: string | null;
  shortExpiryAgreed: boolean;
}
export interface Inspection {
  id: string;
  purchaseOrderId: string;
  casesAccepted: number;
  casesRejected: number;
  rejectionReasons: string | null;
  photoNote: string | null;
  batchNumber: string;
  expiryMonth: string;
  signedByUserId: string;
  savedByUserId: string | null;
  savedAt: Date | null;
  note: string | null;
  correctsId: string | null;
  createdAt: Date;
}
export interface InspectionLine {
  id: string;
  inspectionId: string;
  poLineId: string;
  casesOnPo: number;
  casesCountShort: number;
  casesAccepted: number;
  casesExcess: number;
  batchFound: string;
  expiryFound: string;
  batchDiffers: boolean;
  expiryDiffers: boolean;
  belowShelfLife: boolean;
  shortExpiryAgreed: boolean;
}
export interface InspectionRejection {
  id: string;
  lineId: string;
  code: InspectionRejectionCode;
  cases: number;
}
export interface InspectionPhoto {
  id: string;
  inspectionId: string;
  ref: string;
}
export interface ReturnNote {
  id: string;
  purchaseOrderId: string;
  type: ReturnNoteType;
  casesRejected: number;
  reason: string;
  state: ReturnNoteState;
  createdAt: Date;
  returnDeadline: Date;
}
export interface SellerFailureEvent {
  id: string;
  sellerId: string;
  purchaseOrderId: string;
  kind: SellerFailureKind;
  at: Date;
}
export interface MargBill {
  id: string;
  purchaseOrderId: string | null;
  salesOrderId: string | null;
  invoiceNumber: string;
  ewayBillNumber: string;
  valuePaise: number;
  matched: boolean;
  mismatchAmountPaise: number | null;
  billedTotalPaise: number | null;
  keyedByUserId: string;
  keyedAt: Date;
}
export interface MargBillLine {
  id: string;
  margBillId: string;
  skuId: string;
  billedBoxes: number;
}
export interface UpcomingReceipt {
  id: string;
  humanNumber: string;
  buyerId: string;
  amountPaise: number;
  bankMessage: string | null;
  utr: string | null;
  status: ReceiptStatus;
  loggedByUserId: string;
  postedByUserId: string | null;
  postedAt: Date | null;
  createdAt: Date;
  bankLedgerId: string | null;
  adjustType: AdjustType | null;
  voucherId: string | null;
}
export interface ReceiptAllocation {
  id: string;
  upcomingReceiptId: string;
  salesOrderId: string | null;
  amountAllocatedPaise: number;
  againstVoucherId: string | null;
}
export interface BankBookEntry {
  id: string;
  direction: BankBookDirection;
  amountPaise: number;
  relatedType: string;
  relatedId: string;
  note: string | null;
  createdAt: Date;
  reversedByEntryId: string | null;
}
export interface DayClose {
  id: string;
  date: Date;
  statementClosingPaise: number;
  bankBookClosingPaise: number;
  matched: boolean;
  closedByUserId: string;
  closedAt: Date;
}
export interface Dispute {
  id: string;
  salesOrderId: string;
  category: DisputeCategory;
  raisedAt: Date;
  resolvedAt: Date | null;
  resolution: string | null;
  resolvedByUserId: string | null;
}
export interface PayoutBatch {
  id: string;
  humanNumber: string;
  status: PayoutBatchStatus;
  createdByUserId: string;
  releasedByUserId: string | null;
  releasedAt: Date | null;
  totalPaise: number;
  createdAt: Date;
  bankLedgerId: string | null;
}
export interface PayoutBatchLine {
  id: string;
  payoutBatchId: string;
  purchaseOrderId: string;
  type: PayoutLineType;
  amountPaise: number;
  refundReasonCode: string | null;
  payeeLedgerId: string | null;
  proofUtr: string | null;
  proofFileRef: string | null;
  paidAt: Date | null;
  paidBy: string | null;
  voucherId: string | null;
}
export interface Trade {
  id: string;
  humanNumber: string;
  buyerId: string;
  sellerId: string | null;
  productId: string;
  skuId: string | null;
  listingId: string | null;
  demandSource: DemandSource;
  buyerStage: BuyerFunnelStage;
  sellerStage: SellerFunnelStage | null;
  boxesWanted: number | null;
  boxesSupplied: number | null;
  boxesAvailable: number | null;
  expiryMonth: string | null;
  moqBoxes: number | null;
  sellerNetPaisePerUnit: number | null;
  buyerRatePaisePerUnit: number | null;
  askId: string | null;
  confirmationId: string | null;
  salesOrderId: string | null;
  purchaseOrderId: string | null;
  isHouse: boolean;
  payMode: PayMode;
  autoConfirmed: boolean;
  creditUsedBeforePaise: number | null;
  creditUsedAfterPaise: number | null;
  paymentBank: string | null;
  paymentUtr: string | null;
  paymentAmountPaise: number | null;
  paymentEnteredByUserId: string | null;
  paymentEnteredAt: Date | null;
  paymentConfirmedByUserId: string | null;
  paymentConfirmedAt: Date | null;
  refundCheckFlag: boolean;
  sellerBillFileId: string | null;
  sellerBillUploadedByUserId: string | null;
  sellerBillUploadedAt: Date | null;
  margBillNumber: string | null;
  margBillFileId: string | null;
  margBillUploadedByUserId: string | null;
  margBillUploadedAt: Date | null;
  inwardMode: DispatchModeFunnel | null;
  inwardDriverMobile: string | null;
  inwardBusDetails: string | null;
  inwardPhotoFileId: string | null;
  inwardLrPhotoFileId: string | null;
  inwardNote: string | null;
  inwardEnteredByUserId: string | null;
  inwardEnteredAt: Date | null;
  outwardMode: DispatchModeFunnel | null;
  outwardDriverMobile: string | null;
  outwardBusDetails: string | null;
  outwardPhotoFileId: string | null;
  outwardLrPhotoFileId: string | null;
  outwardNote: string | null;
  outwardEnteredByUserId: string | null;
  outwardEnteredAt: Date | null;
  buyerDueAt: Date | null;
  sellerDueAt: Date | null;
  sellerStageBeforeHold: SellerFunnelStage | null;
  leakageReasonCode: string | null;
  leakedFromStage: string | null;
  complaintReasonCode: string | null;
  complaintResolveBy: Date | null;
  archivedAt: Date | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}
export interface TradeEvent {
  id: string;
  tradeId: string;
  actionId: string;
  fromBuyerStage: string | null;
  toBuyerStage: string | null;
  fromSellerStage: string | null;
  toSellerStage: string | null;
  userId: string;
  desk: string;
  payloadSummary: string | null;
  createdAt: Date;
}
export interface SupplyWanted {
  id: string;
  buyerId: string;
  productId: string;
  note: string | null;
  createdAt: Date;
}
export interface ReasonCode {
  id: string;
  code: string;
  label: string;
  context: string;
  active: boolean;
}
export interface BankAccount {
  id: string;
  label: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  active: boolean;
}
export interface UploadedFile {
  id: string;
  storedName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedByUserId: string;
  createdAt: Date;
}
export interface Setting {
  key: string;
  value: string;
  updatedAt: Date;
}
export interface EventLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  userId: string;
  oldValue: string | null;
  newValue: string | null;
  reason: string | null;
  createdAt: Date;
  category: string | null;
}
export interface NumberSequence {
  id: string;
  prefix: string;
  year: number;
  lastValue: number;
}
export interface IdempotencyKey {
  id: string;
  method: string;
  path: string;
  responseStatus: number;
  responseBody: string;
  createdAt: Date;
  expiresAt: Date;
}
export interface PartyAccount {
  id: string;
  partyType: PartyType;
  buyerId: string | null;
  sellerId: string | null;
  mobile: string;
  personName: string | null;
  active: boolean;
  createdAt: Date;
  createdByUserId: string;
  lastLoginAt: Date | null;
}
export interface LoginOtp {
  id: string;
  partyAccountId: string;
  codeHash: string;
  expiresAt: Date;
  attemptCount: number;
  maxAttempts: number;
  consumedAt: Date | null;
  createdAt: Date;
}
export interface OtpRequestAttempt {
  id: string;
  mobile: string;
  partyType: PartyType;
  createdAt: Date;
}
export interface Holding {
  id: string;
  partyId: string;
  holderId: string;
  kind: HoldingKind;
  via: HoldingVia;
  source: IntakeSource | null;
  startedAt: Date;
  windowOpenedAt: Date | null;
  backlog: boolean;
  reason: CallOutcome | null;
  reasonAt: Date | null;
  endedAt: Date | null;
  end: HoldingEnd | null;
  systemMarked: boolean;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export interface PoolReview {
  id: string;
  partyId: string;
  poolEnteredAt: Date;
  reviewedByUserId: string;
  reviewedAt: Date;
}
export interface MargBillImport {
  id: string;
  gstin: string;
  partyId: string | null;
  invoiceNo: string;
  billDate: Date;
  netAmountPaise: number;
  importedAt: Date;
}
export interface IntakeLock {
  id: string;
  updatedAt: Date;
}
export interface LedgerGroup {
  id: string;
  name: string;
  nature: LedgerNature;
  isSystem: boolean;
  createdAt: Date;
}
export interface Ledger {
  id: string;
  name: string;
  groupId: string;
  buyerId: string | null;
  sellerId: string | null;
  partySide: PartySide | null;
  gstin: string | null;
  state: string | null;
  openingPaise: number;
  openingSide: LedgerSide;
  isSystem: boolean;
  isActive: boolean;
  createdByUserId: string | null;
  createdAt: Date;
}
export interface Voucher {
  id: string;
  type: VoucherType;
  no: string;
  date: Date;
  narration: string;
  refType: string | null;
  refId: string | null;
  status: VoucherStatus;
  reversesId: string | null;
  createdByUserId: string;
  approvedByUserId: string | null;
  postedAt: Date | null;
  createdAt: Date;
}
export interface VoucherLine {
  id: string;
  voucherId: string;
  ledgerId: string;
  drPaise: number;
  crPaise: number;
}
export interface CreditReference {
  id: string;
  name: string;
  mobile: string;
  note: string | null;
  createdByUserId: string;
  createdAt: Date;
}
export interface CreditLine {
  id: string;
  partyId: string;
  limitPaise: number;
  days: number;
  status: CreditLineStatus;
  suspendReason: CreditSuspendReason | null;
  referenceId: string | null;
  chequeFileRef: string | null;
  approvedRequestId: string | null;
  lastUsedAt: Date | null;
  blockedSince: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface CreditRequest {
  id: string;
  no: string;
  partyId: string;
  fromLimitPaise: number;
  toLimitPaise: number;
  days: number;
  referenceId: string;
  note: string | null;
  chequeFileRef: string | null;
  requestedByUserId: string;
  requestedPosition: StaffPosition | null;
  route: CreditRequestRoute;
  checksJson: string;
  warningsJson: string;
  snapshotJson: string;
  status: CreditRequestStatus;
  decidedByUserId: string | null;
  decidedAt: Date | null;
  decisionReason: string | null;
  createdAt: Date;
  tmNote: string | null;
  tmNoteByUserId: string | null;
  tmNoteAt: Date | null;
}
export interface CreditEdit {
  id: string;
  partyId: string;
  kind: CreditEditKind;
  oldValue: string;
  newValue: string;
  reason: string;
  madeByUserId: string;
  checkedByUserId: string | null;
  status: CreditEditStatus;
  createdAt: Date;
}
export interface PaymentReminder {
  id: string;
  partyId: string;
  voucherId: string | null;
  kind: PaymentReminderKind;
  dueDate: Date;
  scheduledFor: Date;
  sentAt: Date | null;
  status: PaymentReminderStatus;
  createdAt: Date;
}

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-namespace */
export namespace Prisma {
  export type TransactionClient = PrismaClient;
  export type JsonValue = any;
  export type InputJsonValue = any;
  export type UserWhereInput = any;
  export type UserWhereUniqueInput = any;
  export type UserInclude = any;
  export type UserSelect = any;
  export type UserOrderByWithRelationInput = any;
  export type UserCreateInput = any;
  export type UserUncheckedCreateInput = any;
  export type UserUpdateInput = any;
  export type UserUncheckedUpdateInput = any;
  export type UserCreateManyInput = any;
  export type UserGetPayload<T> = Payload<'User', T>;
  export type StaffPositionHistoryWhereInput = any;
  export type StaffPositionHistoryWhereUniqueInput = any;
  export type StaffPositionHistoryInclude = any;
  export type StaffPositionHistorySelect = any;
  export type StaffPositionHistoryOrderByWithRelationInput = any;
  export type StaffPositionHistoryCreateInput = any;
  export type StaffPositionHistoryUncheckedCreateInput = any;
  export type StaffPositionHistoryUpdateInput = any;
  export type StaffPositionHistoryUncheckedUpdateInput = any;
  export type StaffPositionHistoryCreateManyInput = any;
  export type StaffPositionHistoryGetPayload<T> = Payload<'StaffPositionHistory', T>;
  export type VehicleOwnerWhereInput = any;
  export type VehicleOwnerWhereUniqueInput = any;
  export type VehicleOwnerInclude = any;
  export type VehicleOwnerSelect = any;
  export type VehicleOwnerOrderByWithRelationInput = any;
  export type VehicleOwnerCreateInput = any;
  export type VehicleOwnerUncheckedCreateInput = any;
  export type VehicleOwnerUpdateInput = any;
  export type VehicleOwnerUncheckedUpdateInput = any;
  export type VehicleOwnerCreateManyInput = any;
  export type VehicleOwnerGetPayload<T> = Payload<'VehicleOwner', T>;
  export type TransporterWhereInput = any;
  export type TransporterWhereUniqueInput = any;
  export type TransporterInclude = any;
  export type TransporterSelect = any;
  export type TransporterOrderByWithRelationInput = any;
  export type TransporterCreateInput = any;
  export type TransporterUncheckedCreateInput = any;
  export type TransporterUpdateInput = any;
  export type TransporterUncheckedUpdateInput = any;
  export type TransporterCreateManyInput = any;
  export type TransporterGetPayload<T> = Payload<'Transporter', T>;
  export type TripWhereInput = any;
  export type TripWhereUniqueInput = any;
  export type TripInclude = any;
  export type TripSelect = any;
  export type TripOrderByWithRelationInput = any;
  export type TripCreateInput = any;
  export type TripUncheckedCreateInput = any;
  export type TripUpdateInput = any;
  export type TripUncheckedUpdateInput = any;
  export type TripCreateManyInput = any;
  export type TripGetPayload<T> = Payload<'Trip', T>;
  export type TripBillWhereInput = any;
  export type TripBillWhereUniqueInput = any;
  export type TripBillInclude = any;
  export type TripBillSelect = any;
  export type TripBillOrderByWithRelationInput = any;
  export type TripBillCreateInput = any;
  export type TripBillUncheckedCreateInput = any;
  export type TripBillUpdateInput = any;
  export type TripBillUncheckedUpdateInput = any;
  export type TripBillCreateManyInput = any;
  export type TripBillGetPayload<T> = Payload<'TripBill', T>;
  export type CompanyWhereInput = any;
  export type CompanyWhereUniqueInput = any;
  export type CompanyInclude = any;
  export type CompanySelect = any;
  export type CompanyOrderByWithRelationInput = any;
  export type CompanyCreateInput = any;
  export type CompanyUncheckedCreateInput = any;
  export type CompanyUpdateInput = any;
  export type CompanyUncheckedUpdateInput = any;
  export type CompanyCreateManyInput = any;
  export type CompanyGetPayload<T> = Payload<'Company', T>;
  export type ManufacturerWhereInput = any;
  export type ManufacturerWhereUniqueInput = any;
  export type ManufacturerInclude = any;
  export type ManufacturerSelect = any;
  export type ManufacturerOrderByWithRelationInput = any;
  export type ManufacturerCreateInput = any;
  export type ManufacturerUncheckedCreateInput = any;
  export type ManufacturerUpdateInput = any;
  export type ManufacturerUncheckedUpdateInput = any;
  export type ManufacturerCreateManyInput = any;
  export type ManufacturerGetPayload<T> = Payload<'Manufacturer', T>;
  export type TechnicalWhereInput = any;
  export type TechnicalWhereUniqueInput = any;
  export type TechnicalInclude = any;
  export type TechnicalSelect = any;
  export type TechnicalOrderByWithRelationInput = any;
  export type TechnicalCreateInput = any;
  export type TechnicalUncheckedCreateInput = any;
  export type TechnicalUpdateInput = any;
  export type TechnicalUncheckedUpdateInput = any;
  export type TechnicalCreateManyInput = any;
  export type TechnicalGetPayload<T> = Payload<'Technical', T>;
  export type HsnMasterWhereInput = any;
  export type HsnMasterWhereUniqueInput = any;
  export type HsnMasterInclude = any;
  export type HsnMasterSelect = any;
  export type HsnMasterOrderByWithRelationInput = any;
  export type HsnMasterCreateInput = any;
  export type HsnMasterUncheckedCreateInput = any;
  export type HsnMasterUpdateInput = any;
  export type HsnMasterUncheckedUpdateInput = any;
  export type HsnMasterCreateManyInput = any;
  export type HsnMasterGetPayload<T> = Payload<'HsnMaster', T>;
  export type ProductWhereInput = any;
  export type ProductWhereUniqueInput = any;
  export type ProductInclude = any;
  export type ProductSelect = any;
  export type ProductOrderByWithRelationInput = any;
  export type ProductCreateInput = any;
  export type ProductUncheckedCreateInput = any;
  export type ProductUpdateInput = any;
  export type ProductUncheckedUpdateInput = any;
  export type ProductCreateManyInput = any;
  export type ProductGetPayload<T> = Payload<'Product', T>;
  export type PackSizeWhereInput = any;
  export type PackSizeWhereUniqueInput = any;
  export type PackSizeInclude = any;
  export type PackSizeSelect = any;
  export type PackSizeOrderByWithRelationInput = any;
  export type PackSizeCreateInput = any;
  export type PackSizeUncheckedCreateInput = any;
  export type PackSizeUpdateInput = any;
  export type PackSizeUncheckedUpdateInput = any;
  export type PackSizeCreateManyInput = any;
  export type PackSizeGetPayload<T> = Payload<'PackSize', T>;
  export type SkuWhereInput = any;
  export type SkuWhereUniqueInput = any;
  export type SkuInclude = any;
  export type SkuSelect = any;
  export type SkuOrderByWithRelationInput = any;
  export type SkuCreateInput = any;
  export type SkuUncheckedCreateInput = any;
  export type SkuUpdateInput = any;
  export type SkuUncheckedUpdateInput = any;
  export type SkuCreateManyInput = any;
  export type SkuGetPayload<T> = Payload<'Sku', T>;
  export type MarginMatrixCellWhereInput = any;
  export type MarginMatrixCellWhereUniqueInput = any;
  export type MarginMatrixCellInclude = any;
  export type MarginMatrixCellSelect = any;
  export type MarginMatrixCellOrderByWithRelationInput = any;
  export type MarginMatrixCellCreateInput = any;
  export type MarginMatrixCellUncheckedCreateInput = any;
  export type MarginMatrixCellUpdateInput = any;
  export type MarginMatrixCellUncheckedUpdateInput = any;
  export type MarginMatrixCellCreateManyInput = any;
  export type MarginMatrixCellGetPayload<T> = Payload<'MarginMatrixCell', T>;
  export type SkuMarginCellWhereInput = any;
  export type SkuMarginCellWhereUniqueInput = any;
  export type SkuMarginCellInclude = any;
  export type SkuMarginCellSelect = any;
  export type SkuMarginCellOrderByWithRelationInput = any;
  export type SkuMarginCellCreateInput = any;
  export type SkuMarginCellUncheckedCreateInput = any;
  export type SkuMarginCellUpdateInput = any;
  export type SkuMarginCellUncheckedUpdateInput = any;
  export type SkuMarginCellCreateManyInput = any;
  export type SkuMarginCellGetPayload<T> = Payload<'SkuMarginCell', T>;
  export type SellLeadWhereInput = any;
  export type SellLeadWhereUniqueInput = any;
  export type SellLeadInclude = any;
  export type SellLeadSelect = any;
  export type SellLeadOrderByWithRelationInput = any;
  export type SellLeadCreateInput = any;
  export type SellLeadUncheckedCreateInput = any;
  export type SellLeadUpdateInput = any;
  export type SellLeadUncheckedUpdateInput = any;
  export type SellLeadCreateManyInput = any;
  export type SellLeadGetPayload<T> = Payload<'SellLead', T>;
  export type SellLeadEventWhereInput = any;
  export type SellLeadEventWhereUniqueInput = any;
  export type SellLeadEventInclude = any;
  export type SellLeadEventSelect = any;
  export type SellLeadEventOrderByWithRelationInput = any;
  export type SellLeadEventCreateInput = any;
  export type SellLeadEventUncheckedCreateInput = any;
  export type SellLeadEventUpdateInput = any;
  export type SellLeadEventUncheckedUpdateInput = any;
  export type SellLeadEventCreateManyInput = any;
  export type SellLeadEventGetPayload<T> = Payload<'SellLeadEvent', T>;
  export type TehsilWhereInput = any;
  export type TehsilWhereUniqueInput = any;
  export type TehsilInclude = any;
  export type TehsilSelect = any;
  export type TehsilOrderByWithRelationInput = any;
  export type TehsilCreateInput = any;
  export type TehsilUncheckedCreateInput = any;
  export type TehsilUpdateInput = any;
  export type TehsilUncheckedUpdateInput = any;
  export type TehsilCreateManyInput = any;
  export type TehsilGetPayload<T> = Payload<'Tehsil', T>;
  export type PincodeWhereInput = any;
  export type PincodeWhereUniqueInput = any;
  export type PincodeInclude = any;
  export type PincodeSelect = any;
  export type PincodeOrderByWithRelationInput = any;
  export type PincodeCreateInput = any;
  export type PincodeUncheckedCreateInput = any;
  export type PincodeUpdateInput = any;
  export type PincodeUncheckedUpdateInput = any;
  export type PincodeCreateManyInput = any;
  export type PincodeGetPayload<T> = Payload<'Pincode', T>;
  export type SellerWhereInput = any;
  export type SellerWhereUniqueInput = any;
  export type SellerInclude = any;
  export type SellerSelect = any;
  export type SellerOrderByWithRelationInput = any;
  export type SellerCreateInput = any;
  export type SellerUncheckedCreateInput = any;
  export type SellerUpdateInput = any;
  export type SellerUncheckedUpdateInput = any;
  export type SellerCreateManyInput = any;
  export type SellerGetPayload<T> = Payload<'Seller', T>;
  export type SellerManufacturerWhereInput = any;
  export type SellerManufacturerWhereUniqueInput = any;
  export type SellerManufacturerInclude = any;
  export type SellerManufacturerSelect = any;
  export type SellerManufacturerOrderByWithRelationInput = any;
  export type SellerManufacturerCreateInput = any;
  export type SellerManufacturerUncheckedCreateInput = any;
  export type SellerManufacturerUpdateInput = any;
  export type SellerManufacturerUncheckedUpdateInput = any;
  export type SellerManufacturerCreateManyInput = any;
  export type SellerManufacturerGetPayload<T> = Payload<'SellerManufacturer', T>;
  export type ListingWhereInput = any;
  export type ListingWhereUniqueInput = any;
  export type ListingInclude = any;
  export type ListingSelect = any;
  export type ListingOrderByWithRelationInput = any;
  export type ListingCreateInput = any;
  export type ListingUncheckedCreateInput = any;
  export type ListingUpdateInput = any;
  export type ListingUncheckedUpdateInput = any;
  export type ListingCreateManyInput = any;
  export type ListingGetPayload<T> = Payload<'Listing', T>;
  export type ListingTehsilScopeWhereInput = any;
  export type ListingTehsilScopeWhereUniqueInput = any;
  export type ListingTehsilScopeInclude = any;
  export type ListingTehsilScopeSelect = any;
  export type ListingTehsilScopeOrderByWithRelationInput = any;
  export type ListingTehsilScopeCreateInput = any;
  export type ListingTehsilScopeUncheckedCreateInput = any;
  export type ListingTehsilScopeUpdateInput = any;
  export type ListingTehsilScopeUncheckedUpdateInput = any;
  export type ListingTehsilScopeCreateManyInput = any;
  export type ListingTehsilScopeGetPayload<T> = Payload<'ListingTehsilScope', T>;
  export type BuyerWhereInput = any;
  export type BuyerWhereUniqueInput = any;
  export type BuyerInclude = any;
  export type BuyerSelect = any;
  export type BuyerOrderByWithRelationInput = any;
  export type BuyerCreateInput = any;
  export type BuyerUncheckedCreateInput = any;
  export type BuyerUpdateInput = any;
  export type BuyerUncheckedUpdateInput = any;
  export type BuyerCreateManyInput = any;
  export type BuyerGetPayload<T> = Payload<'Buyer', T>;
  export type BuyerManufacturerWhereInput = any;
  export type BuyerManufacturerWhereUniqueInput = any;
  export type BuyerManufacturerInclude = any;
  export type BuyerManufacturerSelect = any;
  export type BuyerManufacturerOrderByWithRelationInput = any;
  export type BuyerManufacturerCreateInput = any;
  export type BuyerManufacturerUncheckedCreateInput = any;
  export type BuyerManufacturerUpdateInput = any;
  export type BuyerManufacturerUncheckedUpdateInput = any;
  export type BuyerManufacturerCreateManyInput = any;
  export type BuyerManufacturerGetPayload<T> = Payload<'BuyerManufacturer', T>;
  export type AskWhereInput = any;
  export type AskWhereUniqueInput = any;
  export type AskInclude = any;
  export type AskSelect = any;
  export type AskOrderByWithRelationInput = any;
  export type AskCreateInput = any;
  export type AskUncheckedCreateInput = any;
  export type AskUpdateInput = any;
  export type AskUncheckedUpdateInput = any;
  export type AskCreateManyInput = any;
  export type AskGetPayload<T> = Payload<'Ask', T>;
  export type CallLogWhereInput = any;
  export type CallLogWhereUniqueInput = any;
  export type CallLogInclude = any;
  export type CallLogSelect = any;
  export type CallLogOrderByWithRelationInput = any;
  export type CallLogCreateInput = any;
  export type CallLogUncheckedCreateInput = any;
  export type CallLogUpdateInput = any;
  export type CallLogUncheckedUpdateInput = any;
  export type CallLogCreateManyInput = any;
  export type CallLogGetPayload<T> = Payload<'CallLog', T>;
  export type SellerConfirmationWhereInput = any;
  export type SellerConfirmationWhereUniqueInput = any;
  export type SellerConfirmationInclude = any;
  export type SellerConfirmationSelect = any;
  export type SellerConfirmationOrderByWithRelationInput = any;
  export type SellerConfirmationCreateInput = any;
  export type SellerConfirmationUncheckedCreateInput = any;
  export type SellerConfirmationUpdateInput = any;
  export type SellerConfirmationUncheckedUpdateInput = any;
  export type SellerConfirmationCreateManyInput = any;
  export type SellerConfirmationGetPayload<T> = Payload<'SellerConfirmation', T>;
  export type SalesOrderWhereInput = any;
  export type SalesOrderWhereUniqueInput = any;
  export type SalesOrderInclude = any;
  export type SalesOrderSelect = any;
  export type SalesOrderOrderByWithRelationInput = any;
  export type SalesOrderCreateInput = any;
  export type SalesOrderUncheckedCreateInput = any;
  export type SalesOrderUpdateInput = any;
  export type SalesOrderUncheckedUpdateInput = any;
  export type SalesOrderCreateManyInput = any;
  export type SalesOrderGetPayload<T> = Payload<'SalesOrder', T>;
  export type SalesOrderLineWhereInput = any;
  export type SalesOrderLineWhereUniqueInput = any;
  export type SalesOrderLineInclude = any;
  export type SalesOrderLineSelect = any;
  export type SalesOrderLineOrderByWithRelationInput = any;
  export type SalesOrderLineCreateInput = any;
  export type SalesOrderLineUncheckedCreateInput = any;
  export type SalesOrderLineUpdateInput = any;
  export type SalesOrderLineUncheckedUpdateInput = any;
  export type SalesOrderLineCreateManyInput = any;
  export type SalesOrderLineGetPayload<T> = Payload<'SalesOrderLine', T>;
  export type PurchaseOrderWhereInput = any;
  export type PurchaseOrderWhereUniqueInput = any;
  export type PurchaseOrderInclude = any;
  export type PurchaseOrderSelect = any;
  export type PurchaseOrderOrderByWithRelationInput = any;
  export type PurchaseOrderCreateInput = any;
  export type PurchaseOrderUncheckedCreateInput = any;
  export type PurchaseOrderUpdateInput = any;
  export type PurchaseOrderUncheckedUpdateInput = any;
  export type PurchaseOrderCreateManyInput = any;
  export type PurchaseOrderGetPayload<T> = Payload<'PurchaseOrder', T>;
  export type PurchaseOrderLineWhereInput = any;
  export type PurchaseOrderLineWhereUniqueInput = any;
  export type PurchaseOrderLineInclude = any;
  export type PurchaseOrderLineSelect = any;
  export type PurchaseOrderLineOrderByWithRelationInput = any;
  export type PurchaseOrderLineCreateInput = any;
  export type PurchaseOrderLineUncheckedCreateInput = any;
  export type PurchaseOrderLineUpdateInput = any;
  export type PurchaseOrderLineUncheckedUpdateInput = any;
  export type PurchaseOrderLineCreateManyInput = any;
  export type PurchaseOrderLineGetPayload<T> = Payload<'PurchaseOrderLine', T>;
  export type InspectionWhereInput = any;
  export type InspectionWhereUniqueInput = any;
  export type InspectionInclude = any;
  export type InspectionSelect = any;
  export type InspectionOrderByWithRelationInput = any;
  export type InspectionCreateInput = any;
  export type InspectionUncheckedCreateInput = any;
  export type InspectionUpdateInput = any;
  export type InspectionUncheckedUpdateInput = any;
  export type InspectionCreateManyInput = any;
  export type InspectionGetPayload<T> = Payload<'Inspection', T>;
  export type InspectionLineWhereInput = any;
  export type InspectionLineWhereUniqueInput = any;
  export type InspectionLineInclude = any;
  export type InspectionLineSelect = any;
  export type InspectionLineOrderByWithRelationInput = any;
  export type InspectionLineCreateInput = any;
  export type InspectionLineUncheckedCreateInput = any;
  export type InspectionLineUpdateInput = any;
  export type InspectionLineUncheckedUpdateInput = any;
  export type InspectionLineCreateManyInput = any;
  export type InspectionLineGetPayload<T> = Payload<'InspectionLine', T>;
  export type InspectionRejectionWhereInput = any;
  export type InspectionRejectionWhereUniqueInput = any;
  export type InspectionRejectionInclude = any;
  export type InspectionRejectionSelect = any;
  export type InspectionRejectionOrderByWithRelationInput = any;
  export type InspectionRejectionCreateInput = any;
  export type InspectionRejectionUncheckedCreateInput = any;
  export type InspectionRejectionUpdateInput = any;
  export type InspectionRejectionUncheckedUpdateInput = any;
  export type InspectionRejectionCreateManyInput = any;
  export type InspectionRejectionGetPayload<T> = Payload<'InspectionRejection', T>;
  export type InspectionPhotoWhereInput = any;
  export type InspectionPhotoWhereUniqueInput = any;
  export type InspectionPhotoInclude = any;
  export type InspectionPhotoSelect = any;
  export type InspectionPhotoOrderByWithRelationInput = any;
  export type InspectionPhotoCreateInput = any;
  export type InspectionPhotoUncheckedCreateInput = any;
  export type InspectionPhotoUpdateInput = any;
  export type InspectionPhotoUncheckedUpdateInput = any;
  export type InspectionPhotoCreateManyInput = any;
  export type InspectionPhotoGetPayload<T> = Payload<'InspectionPhoto', T>;
  export type ReturnNoteWhereInput = any;
  export type ReturnNoteWhereUniqueInput = any;
  export type ReturnNoteInclude = any;
  export type ReturnNoteSelect = any;
  export type ReturnNoteOrderByWithRelationInput = any;
  export type ReturnNoteCreateInput = any;
  export type ReturnNoteUncheckedCreateInput = any;
  export type ReturnNoteUpdateInput = any;
  export type ReturnNoteUncheckedUpdateInput = any;
  export type ReturnNoteCreateManyInput = any;
  export type ReturnNoteGetPayload<T> = Payload<'ReturnNote', T>;
  export type SellerFailureEventWhereInput = any;
  export type SellerFailureEventWhereUniqueInput = any;
  export type SellerFailureEventInclude = any;
  export type SellerFailureEventSelect = any;
  export type SellerFailureEventOrderByWithRelationInput = any;
  export type SellerFailureEventCreateInput = any;
  export type SellerFailureEventUncheckedCreateInput = any;
  export type SellerFailureEventUpdateInput = any;
  export type SellerFailureEventUncheckedUpdateInput = any;
  export type SellerFailureEventCreateManyInput = any;
  export type SellerFailureEventGetPayload<T> = Payload<'SellerFailureEvent', T>;
  export type MargBillWhereInput = any;
  export type MargBillWhereUniqueInput = any;
  export type MargBillInclude = any;
  export type MargBillSelect = any;
  export type MargBillOrderByWithRelationInput = any;
  export type MargBillCreateInput = any;
  export type MargBillUncheckedCreateInput = any;
  export type MargBillUpdateInput = any;
  export type MargBillUncheckedUpdateInput = any;
  export type MargBillCreateManyInput = any;
  export type MargBillGetPayload<T> = Payload<'MargBill', T>;
  export type MargBillLineWhereInput = any;
  export type MargBillLineWhereUniqueInput = any;
  export type MargBillLineInclude = any;
  export type MargBillLineSelect = any;
  export type MargBillLineOrderByWithRelationInput = any;
  export type MargBillLineCreateInput = any;
  export type MargBillLineUncheckedCreateInput = any;
  export type MargBillLineUpdateInput = any;
  export type MargBillLineUncheckedUpdateInput = any;
  export type MargBillLineCreateManyInput = any;
  export type MargBillLineGetPayload<T> = Payload<'MargBillLine', T>;
  export type UpcomingReceiptWhereInput = any;
  export type UpcomingReceiptWhereUniqueInput = any;
  export type UpcomingReceiptInclude = any;
  export type UpcomingReceiptSelect = any;
  export type UpcomingReceiptOrderByWithRelationInput = any;
  export type UpcomingReceiptCreateInput = any;
  export type UpcomingReceiptUncheckedCreateInput = any;
  export type UpcomingReceiptUpdateInput = any;
  export type UpcomingReceiptUncheckedUpdateInput = any;
  export type UpcomingReceiptCreateManyInput = any;
  export type UpcomingReceiptGetPayload<T> = Payload<'UpcomingReceipt', T>;
  export type ReceiptAllocationWhereInput = any;
  export type ReceiptAllocationWhereUniqueInput = any;
  export type ReceiptAllocationInclude = any;
  export type ReceiptAllocationSelect = any;
  export type ReceiptAllocationOrderByWithRelationInput = any;
  export type ReceiptAllocationCreateInput = any;
  export type ReceiptAllocationUncheckedCreateInput = any;
  export type ReceiptAllocationUpdateInput = any;
  export type ReceiptAllocationUncheckedUpdateInput = any;
  export type ReceiptAllocationCreateManyInput = any;
  export type ReceiptAllocationGetPayload<T> = Payload<'ReceiptAllocation', T>;
  export type BankBookEntryWhereInput = any;
  export type BankBookEntryWhereUniqueInput = any;
  export type BankBookEntryInclude = any;
  export type BankBookEntrySelect = any;
  export type BankBookEntryOrderByWithRelationInput = any;
  export type BankBookEntryCreateInput = any;
  export type BankBookEntryUncheckedCreateInput = any;
  export type BankBookEntryUpdateInput = any;
  export type BankBookEntryUncheckedUpdateInput = any;
  export type BankBookEntryCreateManyInput = any;
  export type BankBookEntryGetPayload<T> = Payload<'BankBookEntry', T>;
  export type DayCloseWhereInput = any;
  export type DayCloseWhereUniqueInput = any;
  export type DayCloseInclude = any;
  export type DayCloseSelect = any;
  export type DayCloseOrderByWithRelationInput = any;
  export type DayCloseCreateInput = any;
  export type DayCloseUncheckedCreateInput = any;
  export type DayCloseUpdateInput = any;
  export type DayCloseUncheckedUpdateInput = any;
  export type DayCloseCreateManyInput = any;
  export type DayCloseGetPayload<T> = Payload<'DayClose', T>;
  export type DisputeWhereInput = any;
  export type DisputeWhereUniqueInput = any;
  export type DisputeInclude = any;
  export type DisputeSelect = any;
  export type DisputeOrderByWithRelationInput = any;
  export type DisputeCreateInput = any;
  export type DisputeUncheckedCreateInput = any;
  export type DisputeUpdateInput = any;
  export type DisputeUncheckedUpdateInput = any;
  export type DisputeCreateManyInput = any;
  export type DisputeGetPayload<T> = Payload<'Dispute', T>;
  export type PayoutBatchWhereInput = any;
  export type PayoutBatchWhereUniqueInput = any;
  export type PayoutBatchInclude = any;
  export type PayoutBatchSelect = any;
  export type PayoutBatchOrderByWithRelationInput = any;
  export type PayoutBatchCreateInput = any;
  export type PayoutBatchUncheckedCreateInput = any;
  export type PayoutBatchUpdateInput = any;
  export type PayoutBatchUncheckedUpdateInput = any;
  export type PayoutBatchCreateManyInput = any;
  export type PayoutBatchGetPayload<T> = Payload<'PayoutBatch', T>;
  export type PayoutBatchLineWhereInput = any;
  export type PayoutBatchLineWhereUniqueInput = any;
  export type PayoutBatchLineInclude = any;
  export type PayoutBatchLineSelect = any;
  export type PayoutBatchLineOrderByWithRelationInput = any;
  export type PayoutBatchLineCreateInput = any;
  export type PayoutBatchLineUncheckedCreateInput = any;
  export type PayoutBatchLineUpdateInput = any;
  export type PayoutBatchLineUncheckedUpdateInput = any;
  export type PayoutBatchLineCreateManyInput = any;
  export type PayoutBatchLineGetPayload<T> = Payload<'PayoutBatchLine', T>;
  export type TradeWhereInput = any;
  export type TradeWhereUniqueInput = any;
  export type TradeInclude = any;
  export type TradeSelect = any;
  export type TradeOrderByWithRelationInput = any;
  export type TradeCreateInput = any;
  export type TradeUncheckedCreateInput = any;
  export type TradeUpdateInput = any;
  export type TradeUncheckedUpdateInput = any;
  export type TradeCreateManyInput = any;
  export type TradeGetPayload<T> = Payload<'Trade', T>;
  export type TradeEventWhereInput = any;
  export type TradeEventWhereUniqueInput = any;
  export type TradeEventInclude = any;
  export type TradeEventSelect = any;
  export type TradeEventOrderByWithRelationInput = any;
  export type TradeEventCreateInput = any;
  export type TradeEventUncheckedCreateInput = any;
  export type TradeEventUpdateInput = any;
  export type TradeEventUncheckedUpdateInput = any;
  export type TradeEventCreateManyInput = any;
  export type TradeEventGetPayload<T> = Payload<'TradeEvent', T>;
  export type SupplyWantedWhereInput = any;
  export type SupplyWantedWhereUniqueInput = any;
  export type SupplyWantedInclude = any;
  export type SupplyWantedSelect = any;
  export type SupplyWantedOrderByWithRelationInput = any;
  export type SupplyWantedCreateInput = any;
  export type SupplyWantedUncheckedCreateInput = any;
  export type SupplyWantedUpdateInput = any;
  export type SupplyWantedUncheckedUpdateInput = any;
  export type SupplyWantedCreateManyInput = any;
  export type SupplyWantedGetPayload<T> = Payload<'SupplyWanted', T>;
  export type ReasonCodeWhereInput = any;
  export type ReasonCodeWhereUniqueInput = any;
  export type ReasonCodeInclude = any;
  export type ReasonCodeSelect = any;
  export type ReasonCodeOrderByWithRelationInput = any;
  export type ReasonCodeCreateInput = any;
  export type ReasonCodeUncheckedCreateInput = any;
  export type ReasonCodeUpdateInput = any;
  export type ReasonCodeUncheckedUpdateInput = any;
  export type ReasonCodeCreateManyInput = any;
  export type ReasonCodeGetPayload<T> = Payload<'ReasonCode', T>;
  export type BankAccountWhereInput = any;
  export type BankAccountWhereUniqueInput = any;
  export type BankAccountInclude = any;
  export type BankAccountSelect = any;
  export type BankAccountOrderByWithRelationInput = any;
  export type BankAccountCreateInput = any;
  export type BankAccountUncheckedCreateInput = any;
  export type BankAccountUpdateInput = any;
  export type BankAccountUncheckedUpdateInput = any;
  export type BankAccountCreateManyInput = any;
  export type BankAccountGetPayload<T> = Payload<'BankAccount', T>;
  export type UploadedFileWhereInput = any;
  export type UploadedFileWhereUniqueInput = any;
  export type UploadedFileInclude = any;
  export type UploadedFileSelect = any;
  export type UploadedFileOrderByWithRelationInput = any;
  export type UploadedFileCreateInput = any;
  export type UploadedFileUncheckedCreateInput = any;
  export type UploadedFileUpdateInput = any;
  export type UploadedFileUncheckedUpdateInput = any;
  export type UploadedFileCreateManyInput = any;
  export type UploadedFileGetPayload<T> = Payload<'UploadedFile', T>;
  export type SettingWhereInput = any;
  export type SettingWhereUniqueInput = any;
  export type SettingInclude = any;
  export type SettingSelect = any;
  export type SettingOrderByWithRelationInput = any;
  export type SettingCreateInput = any;
  export type SettingUncheckedCreateInput = any;
  export type SettingUpdateInput = any;
  export type SettingUncheckedUpdateInput = any;
  export type SettingCreateManyInput = any;
  export type SettingGetPayload<T> = Payload<'Setting', T>;
  export type EventLogWhereInput = any;
  export type EventLogWhereUniqueInput = any;
  export type EventLogInclude = any;
  export type EventLogSelect = any;
  export type EventLogOrderByWithRelationInput = any;
  export type EventLogCreateInput = any;
  export type EventLogUncheckedCreateInput = any;
  export type EventLogUpdateInput = any;
  export type EventLogUncheckedUpdateInput = any;
  export type EventLogCreateManyInput = any;
  export type EventLogGetPayload<T> = Payload<'EventLog', T>;
  export type NumberSequenceWhereInput = any;
  export type NumberSequenceWhereUniqueInput = any;
  export type NumberSequenceInclude = any;
  export type NumberSequenceSelect = any;
  export type NumberSequenceOrderByWithRelationInput = any;
  export type NumberSequenceCreateInput = any;
  export type NumberSequenceUncheckedCreateInput = any;
  export type NumberSequenceUpdateInput = any;
  export type NumberSequenceUncheckedUpdateInput = any;
  export type NumberSequenceCreateManyInput = any;
  export type NumberSequenceGetPayload<T> = Payload<'NumberSequence', T>;
  export type IdempotencyKeyWhereInput = any;
  export type IdempotencyKeyWhereUniqueInput = any;
  export type IdempotencyKeyInclude = any;
  export type IdempotencyKeySelect = any;
  export type IdempotencyKeyOrderByWithRelationInput = any;
  export type IdempotencyKeyCreateInput = any;
  export type IdempotencyKeyUncheckedCreateInput = any;
  export type IdempotencyKeyUpdateInput = any;
  export type IdempotencyKeyUncheckedUpdateInput = any;
  export type IdempotencyKeyCreateManyInput = any;
  export type IdempotencyKeyGetPayload<T> = Payload<'IdempotencyKey', T>;
  export type PartyAccountWhereInput = any;
  export type PartyAccountWhereUniqueInput = any;
  export type PartyAccountInclude = any;
  export type PartyAccountSelect = any;
  export type PartyAccountOrderByWithRelationInput = any;
  export type PartyAccountCreateInput = any;
  export type PartyAccountUncheckedCreateInput = any;
  export type PartyAccountUpdateInput = any;
  export type PartyAccountUncheckedUpdateInput = any;
  export type PartyAccountCreateManyInput = any;
  export type PartyAccountGetPayload<T> = Payload<'PartyAccount', T>;
  export type LoginOtpWhereInput = any;
  export type LoginOtpWhereUniqueInput = any;
  export type LoginOtpInclude = any;
  export type LoginOtpSelect = any;
  export type LoginOtpOrderByWithRelationInput = any;
  export type LoginOtpCreateInput = any;
  export type LoginOtpUncheckedCreateInput = any;
  export type LoginOtpUpdateInput = any;
  export type LoginOtpUncheckedUpdateInput = any;
  export type LoginOtpCreateManyInput = any;
  export type LoginOtpGetPayload<T> = Payload<'LoginOtp', T>;
  export type OtpRequestAttemptWhereInput = any;
  export type OtpRequestAttemptWhereUniqueInput = any;
  export type OtpRequestAttemptInclude = any;
  export type OtpRequestAttemptSelect = any;
  export type OtpRequestAttemptOrderByWithRelationInput = any;
  export type OtpRequestAttemptCreateInput = any;
  export type OtpRequestAttemptUncheckedCreateInput = any;
  export type OtpRequestAttemptUpdateInput = any;
  export type OtpRequestAttemptUncheckedUpdateInput = any;
  export type OtpRequestAttemptCreateManyInput = any;
  export type OtpRequestAttemptGetPayload<T> = Payload<'OtpRequestAttempt', T>;
  export type HoldingWhereInput = any;
  export type HoldingWhereUniqueInput = any;
  export type HoldingInclude = any;
  export type HoldingSelect = any;
  export type HoldingOrderByWithRelationInput = any;
  export type HoldingCreateInput = any;
  export type HoldingUncheckedCreateInput = any;
  export type HoldingUpdateInput = any;
  export type HoldingUncheckedUpdateInput = any;
  export type HoldingCreateManyInput = any;
  export type HoldingGetPayload<T> = Payload<'Holding', T>;
  export type PoolReviewWhereInput = any;
  export type PoolReviewWhereUniqueInput = any;
  export type PoolReviewInclude = any;
  export type PoolReviewSelect = any;
  export type PoolReviewOrderByWithRelationInput = any;
  export type PoolReviewCreateInput = any;
  export type PoolReviewUncheckedCreateInput = any;
  export type PoolReviewUpdateInput = any;
  export type PoolReviewUncheckedUpdateInput = any;
  export type PoolReviewCreateManyInput = any;
  export type PoolReviewGetPayload<T> = Payload<'PoolReview', T>;
  export type MargBillImportWhereInput = any;
  export type MargBillImportWhereUniqueInput = any;
  export type MargBillImportInclude = any;
  export type MargBillImportSelect = any;
  export type MargBillImportOrderByWithRelationInput = any;
  export type MargBillImportCreateInput = any;
  export type MargBillImportUncheckedCreateInput = any;
  export type MargBillImportUpdateInput = any;
  export type MargBillImportUncheckedUpdateInput = any;
  export type MargBillImportCreateManyInput = any;
  export type MargBillImportGetPayload<T> = Payload<'MargBillImport', T>;
  export type IntakeLockWhereInput = any;
  export type IntakeLockWhereUniqueInput = any;
  export type IntakeLockInclude = any;
  export type IntakeLockSelect = any;
  export type IntakeLockOrderByWithRelationInput = any;
  export type IntakeLockCreateInput = any;
  export type IntakeLockUncheckedCreateInput = any;
  export type IntakeLockUpdateInput = any;
  export type IntakeLockUncheckedUpdateInput = any;
  export type IntakeLockCreateManyInput = any;
  export type IntakeLockGetPayload<T> = Payload<'IntakeLock', T>;
  export type LedgerGroupWhereInput = any;
  export type LedgerGroupWhereUniqueInput = any;
  export type LedgerGroupInclude = any;
  export type LedgerGroupSelect = any;
  export type LedgerGroupOrderByWithRelationInput = any;
  export type LedgerGroupCreateInput = any;
  export type LedgerGroupUncheckedCreateInput = any;
  export type LedgerGroupUpdateInput = any;
  export type LedgerGroupUncheckedUpdateInput = any;
  export type LedgerGroupCreateManyInput = any;
  export type LedgerGroupGetPayload<T> = Payload<'LedgerGroup', T>;
  export type LedgerWhereInput = any;
  export type LedgerWhereUniqueInput = any;
  export type LedgerInclude = any;
  export type LedgerSelect = any;
  export type LedgerOrderByWithRelationInput = any;
  export type LedgerCreateInput = any;
  export type LedgerUncheckedCreateInput = any;
  export type LedgerUpdateInput = any;
  export type LedgerUncheckedUpdateInput = any;
  export type LedgerCreateManyInput = any;
  export type LedgerGetPayload<T> = Payload<'Ledger', T>;
  export type VoucherWhereInput = any;
  export type VoucherWhereUniqueInput = any;
  export type VoucherInclude = any;
  export type VoucherSelect = any;
  export type VoucherOrderByWithRelationInput = any;
  export type VoucherCreateInput = any;
  export type VoucherUncheckedCreateInput = any;
  export type VoucherUpdateInput = any;
  export type VoucherUncheckedUpdateInput = any;
  export type VoucherCreateManyInput = any;
  export type VoucherGetPayload<T> = Payload<'Voucher', T>;
  export type VoucherLineWhereInput = any;
  export type VoucherLineWhereUniqueInput = any;
  export type VoucherLineInclude = any;
  export type VoucherLineSelect = any;
  export type VoucherLineOrderByWithRelationInput = any;
  export type VoucherLineCreateInput = any;
  export type VoucherLineUncheckedCreateInput = any;
  export type VoucherLineUpdateInput = any;
  export type VoucherLineUncheckedUpdateInput = any;
  export type VoucherLineCreateManyInput = any;
  export type VoucherLineGetPayload<T> = Payload<'VoucherLine', T>;
  export type CreditReferenceWhereInput = any;
  export type CreditReferenceWhereUniqueInput = any;
  export type CreditReferenceInclude = any;
  export type CreditReferenceSelect = any;
  export type CreditReferenceOrderByWithRelationInput = any;
  export type CreditReferenceCreateInput = any;
  export type CreditReferenceUncheckedCreateInput = any;
  export type CreditReferenceUpdateInput = any;
  export type CreditReferenceUncheckedUpdateInput = any;
  export type CreditReferenceCreateManyInput = any;
  export type CreditReferenceGetPayload<T> = Payload<'CreditReference', T>;
  export type CreditLineWhereInput = any;
  export type CreditLineWhereUniqueInput = any;
  export type CreditLineInclude = any;
  export type CreditLineSelect = any;
  export type CreditLineOrderByWithRelationInput = any;
  export type CreditLineCreateInput = any;
  export type CreditLineUncheckedCreateInput = any;
  export type CreditLineUpdateInput = any;
  export type CreditLineUncheckedUpdateInput = any;
  export type CreditLineCreateManyInput = any;
  export type CreditLineGetPayload<T> = Payload<'CreditLine', T>;
  export type CreditRequestWhereInput = any;
  export type CreditRequestWhereUniqueInput = any;
  export type CreditRequestInclude = any;
  export type CreditRequestSelect = any;
  export type CreditRequestOrderByWithRelationInput = any;
  export type CreditRequestCreateInput = any;
  export type CreditRequestUncheckedCreateInput = any;
  export type CreditRequestUpdateInput = any;
  export type CreditRequestUncheckedUpdateInput = any;
  export type CreditRequestCreateManyInput = any;
  export type CreditRequestGetPayload<T> = Payload<'CreditRequest', T>;
  export type CreditEditWhereInput = any;
  export type CreditEditWhereUniqueInput = any;
  export type CreditEditInclude = any;
  export type CreditEditSelect = any;
  export type CreditEditOrderByWithRelationInput = any;
  export type CreditEditCreateInput = any;
  export type CreditEditUncheckedCreateInput = any;
  export type CreditEditUpdateInput = any;
  export type CreditEditUncheckedUpdateInput = any;
  export type CreditEditCreateManyInput = any;
  export type CreditEditGetPayload<T> = Payload<'CreditEdit', T>;
  export type PaymentReminderWhereInput = any;
  export type PaymentReminderWhereUniqueInput = any;
  export type PaymentReminderInclude = any;
  export type PaymentReminderSelect = any;
  export type PaymentReminderOrderByWithRelationInput = any;
  export type PaymentReminderCreateInput = any;
  export type PaymentReminderUncheckedCreateInput = any;
  export type PaymentReminderUpdateInput = any;
  export type PaymentReminderUncheckedUpdateInput = any;
  export type PaymentReminderCreateManyInput = any;
  export type PaymentReminderGetPayload<T> = Payload<'PaymentReminder', T>;
}

export interface ModelTypes {
  User: User;
  StaffPositionHistory: StaffPositionHistory;
  VehicleOwner: VehicleOwner;
  Transporter: Transporter;
  Trip: Trip;
  TripBill: TripBill;
  Company: Company;
  Manufacturer: Manufacturer;
  Technical: Technical;
  HsnMaster: HsnMaster;
  Product: Product;
  PackSize: PackSize;
  Sku: Sku;
  MarginMatrixCell: MarginMatrixCell;
  SkuMarginCell: SkuMarginCell;
  SellLead: SellLead;
  SellLeadEvent: SellLeadEvent;
  Tehsil: Tehsil;
  Pincode: Pincode;
  Seller: Seller;
  SellerManufacturer: SellerManufacturer;
  Listing: Listing;
  ListingTehsilScope: ListingTehsilScope;
  Buyer: Buyer;
  BuyerManufacturer: BuyerManufacturer;
  Ask: Ask;
  CallLog: CallLog;
  SellerConfirmation: SellerConfirmation;
  SalesOrder: SalesOrder;
  SalesOrderLine: SalesOrderLine;
  PurchaseOrder: PurchaseOrder;
  PurchaseOrderLine: PurchaseOrderLine;
  Inspection: Inspection;
  InspectionLine: InspectionLine;
  InspectionRejection: InspectionRejection;
  InspectionPhoto: InspectionPhoto;
  ReturnNote: ReturnNote;
  SellerFailureEvent: SellerFailureEvent;
  MargBill: MargBill;
  MargBillLine: MargBillLine;
  UpcomingReceipt: UpcomingReceipt;
  ReceiptAllocation: ReceiptAllocation;
  BankBookEntry: BankBookEntry;
  DayClose: DayClose;
  Dispute: Dispute;
  PayoutBatch: PayoutBatch;
  PayoutBatchLine: PayoutBatchLine;
  Trade: Trade;
  TradeEvent: TradeEvent;
  SupplyWanted: SupplyWanted;
  ReasonCode: ReasonCode;
  BankAccount: BankAccount;
  UploadedFile: UploadedFile;
  Setting: Setting;
  EventLog: EventLog;
  NumberSequence: NumberSequence;
  IdempotencyKey: IdempotencyKey;
  PartyAccount: PartyAccount;
  LoginOtp: LoginOtp;
  OtpRequestAttempt: OtpRequestAttempt;
  Holding: Holding;
  PoolReview: PoolReview;
  MargBillImport: MargBillImport;
  IntakeLock: IntakeLock;
  LedgerGroup: LedgerGroup;
  Ledger: Ledger;
  Voucher: Voucher;
  VoucherLine: VoucherLine;
  CreditReference: CreditReference;
  CreditLine: CreditLine;
  CreditRequest: CreditRequest;
  CreditEdit: CreditEdit;
  PaymentReminder: PaymentReminder;
}
export type ModelName = keyof ModelTypes;

/** Each model's relation fields: which model, a list or one, and whether one can be missing. */
export interface RelationTypes {
  User: {
    callLogs: { model: 'CallLog'; many: true; nullable: false };
    reportsTo: { model: 'User'; many: false; nullable: true };
    reports: { model: 'User'; many: true; nullable: false };
    workingArea: { model: 'Tehsil'; many: false; nullable: true };
    positionHistory: { model: 'StaffPositionHistory'; many: true; nullable: false };
    vehicleOwners: { model: 'VehicleOwner'; many: true; nullable: false };
    acquiredBuyers: { model: 'Buyer'; many: true; nullable: false };
    acquiredSellers: { model: 'Seller'; many: true; nullable: false };
    holdings: { model: 'Holding'; many: true; nullable: false };
    poolReviews: { model: 'PoolReview'; many: true; nullable: false };
  };
  StaffPositionHistory: {
    staff: { model: 'User'; many: false; nullable: false };
  };
  VehicleOwner: {
    homeArea: { model: 'Tehsil'; many: false; nullable: true };
    createdBy: { model: 'User'; many: false; nullable: false };
    trips: { model: 'Trip'; many: true; nullable: false };
  };
  Transporter: {
    tripBills: { model: 'TripBill'; many: true; nullable: false };
  };
  Trip: {
    vehicleOwner: { model: 'VehicleOwner'; many: false; nullable: false };
    bills: { model: 'TripBill'; many: true; nullable: false };
  };
  TripBill: {
    trip: { model: 'Trip'; many: false; nullable: false };
    margBill: { model: 'MargBill'; many: false; nullable: false };
    salesOrder: { model: 'SalesOrder'; many: false; nullable: false };
    transporter: { model: 'Transporter'; many: false; nullable: true };
  };
  Company: {
  };
  Manufacturer: {
    products: { model: 'Product'; many: true; nullable: false };
    dealers: { model: 'SellerManufacturer'; many: true; nullable: false };
    buyerDealers: { model: 'BuyerManufacturer'; many: true; nullable: false };
  };
  Technical: {
    products: { model: 'Product'; many: true; nullable: false };
  };
  HsnMaster: {
    products: { model: 'Product'; many: true; nullable: false };
  };
  Product: {
    manufacturer: { model: 'Manufacturer'; many: false; nullable: false };
    technical: { model: 'Technical'; many: false; nullable: false };
    hsnMaster: { model: 'HsnMaster'; many: false; nullable: false };
    skus: { model: 'Sku'; many: true; nullable: false };
    asks: { model: 'Ask'; many: true; nullable: false };
    callLogs: { model: 'CallLog'; many: true; nullable: false };
    packSizes: { model: 'PackSize'; many: true; nullable: false };
    trades: { model: 'Trade'; many: true; nullable: false };
    supplyWanted: { model: 'SupplyWanted'; many: true; nullable: false };
  };
  PackSize: {
    product: { model: 'Product'; many: false; nullable: false };
  };
  Sku: {
    product: { model: 'Product'; many: false; nullable: false };
    listings: { model: 'Listing'; many: true; nullable: false };
    asks: { model: 'Ask'; many: true; nullable: false };
    callLogs: { model: 'CallLog'; many: true; nullable: false };
    salesOrderLines: { model: 'SalesOrderLine'; many: true; nullable: false };
    purchaseOrderLines: { model: 'PurchaseOrderLine'; many: true; nullable: false };
    trades: { model: 'Trade'; many: true; nullable: false };
    skuMarginCells: { model: 'SkuMarginCell'; many: true; nullable: false };
    sellLeads: { model: 'SellLead'; many: true; nullable: false };
    margBillLines: { model: 'MargBillLine'; many: true; nullable: false };
  };
  MarginMatrixCell: {
  };
  SkuMarginCell: {
    sku: { model: 'Sku'; many: false; nullable: false };
  };
  SellLead: {
    firm: { model: 'Buyer'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: true };
    seller: { model: 'Seller'; many: false; nullable: true };
    events: { model: 'SellLeadEvent'; many: true; nullable: false };
  };
  SellLeadEvent: {
    lead: { model: 'SellLead'; many: false; nullable: false };
  };
  Tehsil: {
    pincodes: { model: 'Pincode'; many: true; nullable: false };
    sellers: { model: 'Seller'; many: true; nullable: false };
    buyers: { model: 'Buyer'; many: true; nullable: false };
    scopes: { model: 'ListingTehsilScope'; many: true; nullable: false };
    staffWorkingHere: { model: 'User'; many: true; nullable: false };
    vehicleOwners: { model: 'VehicleOwner'; many: true; nullable: false };
  };
  Pincode: {
    tehsil: { model: 'Tehsil'; many: false; nullable: false };
  };
  Seller: {
    tehsil: { model: 'Tehsil'; many: false; nullable: false };
    acquiredBy: { model: 'User'; many: false; nullable: true };
    listings: { model: 'Listing'; many: true; nullable: false };
    confirmations: { model: 'SellerConfirmation'; many: true; nullable: false };
    dealerships: { model: 'SellerManufacturer'; many: true; nullable: false };
    salesOrderLines: { model: 'SalesOrderLine'; many: true; nullable: false };
    purchaseOrders: { model: 'PurchaseOrder'; many: true; nullable: false };
    trades: { model: 'Trade'; many: true; nullable: false };
    portalAccounts: { model: 'PartyAccount'; many: true; nullable: false };
    sellLeadsOnboarded: { model: 'SellLead'; many: true; nullable: false };
    failureEvents: { model: 'SellerFailureEvent'; many: true; nullable: false };
    ledgers: { model: 'Ledger'; many: true; nullable: false };
  };
  SellerManufacturer: {
    seller: { model: 'Seller'; many: false; nullable: false };
    manufacturer: { model: 'Manufacturer'; many: false; nullable: false };
  };
  Listing: {
    seller: { model: 'Seller'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: false };
    tehsilScope: { model: 'ListingTehsilScope'; many: true; nullable: false };
    confirmations: { model: 'SellerConfirmation'; many: true; nullable: false };
    trades: { model: 'Trade'; many: true; nullable: false };
  };
  ListingTehsilScope: {
    listing: { model: 'Listing'; many: false; nullable: false };
    tehsil: { model: 'Tehsil'; many: false; nullable: false };
  };
  Buyer: {
    tehsil: { model: 'Tehsil'; many: false; nullable: false };
    acquiredBy: { model: 'User'; many: false; nullable: true };
    asks: { model: 'Ask'; many: true; nullable: false };
    callLogs: { model: 'CallLog'; many: true; nullable: false };
    confirmations: { model: 'SellerConfirmation'; many: true; nullable: false };
    salesOrders: { model: 'SalesOrder'; many: true; nullable: false };
    upcomingReceipts: { model: 'UpcomingReceipt'; many: true; nullable: false };
    dealerships: { model: 'BuyerManufacturer'; many: true; nullable: false };
    trades: { model: 'Trade'; many: true; nullable: false };
    supplyWanted: { model: 'SupplyWanted'; many: true; nullable: false };
    portalAccounts: { model: 'PartyAccount'; many: true; nullable: false };
    holdings: { model: 'Holding'; many: true; nullable: false };
    poolReviews: { model: 'PoolReview'; many: true; nullable: false };
    margBillImports: { model: 'MargBillImport'; many: true; nullable: false };
    sellLeads: { model: 'SellLead'; many: true; nullable: false };
    ledgers: { model: 'Ledger'; many: true; nullable: false };
    creditLine: { model: 'CreditLine'; many: false; nullable: true };
    creditRequests: { model: 'CreditRequest'; many: true; nullable: false };
    creditEdits: { model: 'CreditEdit'; many: true; nullable: false };
    paymentReminders: { model: 'PaymentReminder'; many: true; nullable: false };
  };
  BuyerManufacturer: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    manufacturer: { model: 'Manufacturer'; many: false; nullable: false };
  };
  Ask: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    product: { model: 'Product'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: true };
    confirmations: { model: 'SellerConfirmation'; many: true; nullable: false };
    trade: { model: 'Trade'; many: false; nullable: true };
  };
  CallLog: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    product: { model: 'Product'; many: false; nullable: true };
    sku: { model: 'Sku'; many: false; nullable: true };
    byUser: { model: 'User'; many: false; nullable: false };
  };
  SellerConfirmation: {
    seller: { model: 'Seller'; many: false; nullable: false };
    buyer: { model: 'Buyer'; many: false; nullable: false };
    listing: { model: 'Listing'; many: false; nullable: true };
    ask: { model: 'Ask'; many: false; nullable: true };
    salesOrderLine: { model: 'SalesOrderLine'; many: false; nullable: true };
    trade: { model: 'Trade'; many: false; nullable: true };
  };
  SalesOrder: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    lines: { model: 'SalesOrderLine'; many: true; nullable: false };
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: true };
    receiptAllocations: { model: 'ReceiptAllocation'; many: true; nullable: false };
    disputes: { model: 'Dispute'; many: true; nullable: false };
    trade: { model: 'Trade'; many: false; nullable: true };
    tripBills: { model: 'TripBill'; many: true; nullable: false };
    margBill: { model: 'MargBill'; many: false; nullable: true };
  };
  SalesOrderLine: {
    salesOrder: { model: 'SalesOrder'; many: false; nullable: false };
    confirmation: { model: 'SellerConfirmation'; many: false; nullable: false };
    seller: { model: 'Seller'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: false };
  };
  PurchaseOrder: {
    salesOrder: { model: 'SalesOrder'; many: false; nullable: true };
    seller: { model: 'Seller'; many: false; nullable: false };
    lines: { model: 'PurchaseOrderLine'; many: true; nullable: false };
    inspections: { model: 'Inspection'; many: true; nullable: false };
    returnNotes: { model: 'ReturnNote'; many: true; nullable: false };
    failureEvents: { model: 'SellerFailureEvent'; many: true; nullable: false };
    margBill: { model: 'MargBill'; many: false; nullable: true };
    payoutLines: { model: 'PayoutBatchLine'; many: true; nullable: false };
    trade: { model: 'Trade'; many: false; nullable: true };
  };
  PurchaseOrderLine: {
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: false };
    inspectionLines: { model: 'InspectionLine'; many: true; nullable: false };
  };
  Inspection: {
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: false };
    corrects: { model: 'Inspection'; many: false; nullable: true };
    correctedBy: { model: 'Inspection'; many: true; nullable: false };
    lines: { model: 'InspectionLine'; many: true; nullable: false };
    photos: { model: 'InspectionPhoto'; many: true; nullable: false };
  };
  InspectionLine: {
    inspection: { model: 'Inspection'; many: false; nullable: false };
    poLine: { model: 'PurchaseOrderLine'; many: false; nullable: false };
    rejections: { model: 'InspectionRejection'; many: true; nullable: false };
  };
  InspectionRejection: {
    line: { model: 'InspectionLine'; many: false; nullable: false };
  };
  InspectionPhoto: {
    inspection: { model: 'Inspection'; many: false; nullable: false };
  };
  ReturnNote: {
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: false };
  };
  SellerFailureEvent: {
    seller: { model: 'Seller'; many: false; nullable: false };
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: false };
  };
  MargBill: {
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: true };
    salesOrder: { model: 'SalesOrder'; many: false; nullable: true };
    lines: { model: 'MargBillLine'; many: true; nullable: false };
    tripBill: { model: 'TripBill'; many: false; nullable: true };
  };
  MargBillLine: {
    margBill: { model: 'MargBill'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: false };
  };
  UpcomingReceipt: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    allocations: { model: 'ReceiptAllocation'; many: true; nullable: false };
    bankLedger: { model: 'Ledger'; many: false; nullable: true };
    voucher: { model: 'Voucher'; many: false; nullable: true };
  };
  ReceiptAllocation: {
    upcomingReceipt: { model: 'UpcomingReceipt'; many: false; nullable: false };
    salesOrder: { model: 'SalesOrder'; many: false; nullable: true };
    againstVoucher: { model: 'Voucher'; many: false; nullable: true };
  };
  BankBookEntry: {
  };
  DayClose: {
  };
  Dispute: {
    salesOrder: { model: 'SalesOrder'; many: false; nullable: false };
  };
  PayoutBatch: {
    lines: { model: 'PayoutBatchLine'; many: true; nullable: false };
    bankLedger: { model: 'Ledger'; many: false; nullable: true };
  };
  PayoutBatchLine: {
    payoutBatch: { model: 'PayoutBatch'; many: false; nullable: false };
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: false };
    payeeLedger: { model: 'Ledger'; many: false; nullable: true };
    voucher: { model: 'Voucher'; many: false; nullable: true };
  };
  Trade: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    seller: { model: 'Seller'; many: false; nullable: true };
    product: { model: 'Product'; many: false; nullable: false };
    sku: { model: 'Sku'; many: false; nullable: true };
    listing: { model: 'Listing'; many: false; nullable: true };
    ask: { model: 'Ask'; many: false; nullable: true };
    confirmation: { model: 'SellerConfirmation'; many: false; nullable: true };
    salesOrder: { model: 'SalesOrder'; many: false; nullable: true };
    purchaseOrder: { model: 'PurchaseOrder'; many: false; nullable: true };
    events: { model: 'TradeEvent'; many: true; nullable: false };
  };
  TradeEvent: {
    trade: { model: 'Trade'; many: false; nullable: false };
  };
  SupplyWanted: {
    buyer: { model: 'Buyer'; many: false; nullable: false };
    product: { model: 'Product'; many: false; nullable: false };
  };
  ReasonCode: {
  };
  BankAccount: {
  };
  UploadedFile: {
  };
  Setting: {
  };
  EventLog: {
  };
  NumberSequence: {
  };
  IdempotencyKey: {
  };
  PartyAccount: {
    buyer: { model: 'Buyer'; many: false; nullable: true };
    seller: { model: 'Seller'; many: false; nullable: true };
    otps: { model: 'LoginOtp'; many: true; nullable: false };
  };
  LoginOtp: {
    partyAccount: { model: 'PartyAccount'; many: false; nullable: false };
  };
  OtpRequestAttempt: {
  };
  Holding: {
    party: { model: 'Buyer'; many: false; nullable: false };
    holder: { model: 'User'; many: false; nullable: false };
  };
  PoolReview: {
    party: { model: 'Buyer'; many: false; nullable: false };
    reviewedBy: { model: 'User'; many: false; nullable: false };
  };
  MargBillImport: {
    party: { model: 'Buyer'; many: false; nullable: true };
  };
  IntakeLock: {
  };
  LedgerGroup: {
    ledgers: { model: 'Ledger'; many: true; nullable: false };
  };
  Ledger: {
    group: { model: 'LedgerGroup'; many: false; nullable: false };
    buyer: { model: 'Buyer'; many: false; nullable: true };
    seller: { model: 'Seller'; many: false; nullable: true };
    lines: { model: 'VoucherLine'; many: true; nullable: false };
    upcomingReceipts: { model: 'UpcomingReceipt'; many: true; nullable: false };
    payoutBatches: { model: 'PayoutBatch'; many: true; nullable: false };
    payeeOnLines: { model: 'PayoutBatchLine'; many: true; nullable: false };
  };
  Voucher: {
    reverses: { model: 'Voucher'; many: false; nullable: true };
    reversedBy: { model: 'Voucher'; many: false; nullable: true };
    lines: { model: 'VoucherLine'; many: true; nullable: false };
    upcomingReceipts: { model: 'UpcomingReceipt'; many: true; nullable: false };
    payoutBatchLines: { model: 'PayoutBatchLine'; many: true; nullable: false };
    receiptAllocationsAgainst: { model: 'ReceiptAllocation'; many: true; nullable: false };
    paymentReminders: { model: 'PaymentReminder'; many: true; nullable: false };
  };
  VoucherLine: {
    voucher: { model: 'Voucher'; many: false; nullable: false };
    ledger: { model: 'Ledger'; many: false; nullable: false };
  };
  CreditReference: {
    creditLines: { model: 'CreditLine'; many: true; nullable: false };
    creditRequests: { model: 'CreditRequest'; many: true; nullable: false };
  };
  CreditLine: {
    party: { model: 'Buyer'; many: false; nullable: false };
    reference: { model: 'CreditReference'; many: false; nullable: true };
  };
  CreditRequest: {
    party: { model: 'Buyer'; many: false; nullable: false };
    reference: { model: 'CreditReference'; many: false; nullable: false };
  };
  CreditEdit: {
    party: { model: 'Buyer'; many: false; nullable: false };
  };
  PaymentReminder: {
    party: { model: 'Buyer'; many: false; nullable: false };
    voucher: { model: 'Voucher'; many: false; nullable: true };
  };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type Off = false | undefined | null;
type Nested<A> = A extends object ? A : {};
type RelPayload<R, A> = R extends { model: infer T extends ModelName; many: true }
  ? Payload<T, Nested<A>>[]
  : R extends { model: infer T extends ModelName; nullable: true }
    ? Payload<T, Nested<A>> | null
    : R extends { model: infer T extends ModelName }
      ? Payload<T, Nested<A>>
      : never;
type CountPayload<C> = C extends { select: infer S } ? { [K in keyof S]: number } : Record<string, number>;
type IncludePayload<M extends ModelName, I> = {
  -readonly [K in keyof I as I[K] extends Off ? never : K]: K extends keyof RelationTypes[M]
    ? RelPayload<RelationTypes[M][K], I[K]>
    : K extends '_count'
      ? CountPayload<I[K]>
      : never;
};
type SelectPayload<M extends ModelName, S> = {
  -readonly [K in keyof S as S[K] extends Off ? never : K]: K extends keyof ModelTypes[M]
    ? ModelTypes[M][K]
    : K extends keyof RelationTypes[M]
      ? RelPayload<RelationTypes[M][K], S[K]>
      : K extends '_count'
        ? CountPayload<S[K]>
        : never;
};
/** The row a query returns, given its `include` / `select` (as Prisma's generated types work it out). */
export type Payload<M extends ModelName, A> = A extends { select: infer S }
  ? SelectPayload<M, S>
  : A extends { include: infer I }
    ? ModelTypes[M] & IncludePayload<M, I>
    : ModelTypes[M];

