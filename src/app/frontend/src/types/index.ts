export interface User {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  role: 'admin' | 'cashier';
  isActive?: boolean;
  lastLogin?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface Product {
  id: string;
  productName: string;
  sku?: string;
  barcode?: string;
  unitType: string;
  purchasePrice: number;
  retailPrice: number;
  wholesalePrice?: number;
  gstPercentage: number;
  currentStock: number;
  reorderLevel: number;
  expiryDate?: string;
  isActive: boolean;
  category?: Category;
  categoryId?: string;
  imageUrl?: string;
}

export interface Customer {
  id: string;
  customerName: string;
  phone?: string;
  address?: string;
  creditLimit: number;
  outstandingBalance: number;
}

export interface Supplier {
  id: string;
  supplierName: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  outstandingBalance: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  unitType: string;
  quantity: number;
  sellingPrice: number;
  purchasePrice: number;
  gstPercentage: number;
  barcode?: string;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  customerId?: string;
  customer?: Customer;
  cashierId: string;
  cashier?: { fullName: string };
  subtotal: number;
  discountType?: 'percentage' | 'fixed';
  discountValue: number;
  totalGst: number;
  grandTotal: number;
  paymentMethod?: 'cash' | 'upi';
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  cancellationStatus: boolean;
  createdAt: string;
  items?: SaleItem[];
  payments?: Payment[];
}

export interface SaleItem {
  id: string;
  productId: string;
  product?: { productName: string; unitType: string };
  quantity: number;
  sellingPrice: number;
  purchasePrice: number;
  profitAmount: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
}

export interface Payment {
  id: string;
  saleId: string;
  amountPaid: number;
  paymentMethod: 'cash' | 'upi';
  paymentDate: string;
}

export interface SuspendedBill {
  id: string;
  cashierId: string;
  customerId?: string;
  customer?: { customerName: string; phone?: string };
  cartData: CartItem[];
  subtotal?: number;
  expiresAt: string;
  createdAt: string;
}

export interface CashierShift {
  id: string;
  cashierId: string;
  cashier?: { fullName: string };
  startTime: string;
  endTime?: string;
  startingCash: number;
  endingCash?: number;
  totalSales: number;
  cashSales: number;
  upiSales: number;
  shiftClosed: boolean;
}
