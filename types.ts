// Fix: Populating the types.ts file with all necessary type definitions.
export enum Role {
  Member = 'موظف قسم',
  HotelManager = 'مدير الفندق',
  ProcurementOfficer = 'مسؤول مشتريات',
  ProcurementManager = 'مدير مشتريات',
  Finance = 'المدير المالي',
}

export interface User {
  id: string;
  name: string;
  role: Role;
}

export type Page = 'Dashboard' | 'Requisitions' | 'Orders' | 'Suppliers' | 'Users';

export enum RequisitionStatus {
  Draft = 'مسودة',
  PendingHotelManager = 'بانتظار موافقة مدير الفندق',
  PendingProcurementEnrichment = 'بانتظار إثراء المشتريات',
  PendingProcurementManager = 'بانتظار موافقة مدير المشتريات',
  PendingFinance = 'بانتظار موافقة المدير المالي',
  Approved = 'معتمد',
  Rejected = 'مرفوض',
}

export interface PurchaseRequisitionItem {
  id: string;
  name: string;
  quantity: number;
  estimatedPrice: number;
  suggestedSuppliers?: string[];
  selectedSupplierId?: string;
}

export interface ApprovalHistory {
  by: string;
  role: Role;
  status: RequisitionStatus;
  date: string;
  notes?: string;
}

export interface PurchaseRequisition {
  id: string;
  requesterId: string;
  requesterName: string;
  department: string;
  date: string;
  items: PurchaseRequisitionItem[];
  status: RequisitionStatus;
  approvalHistory: ApprovalHistory[];
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  requisitionId: string;
  isRead: boolean;
  date: string;
}