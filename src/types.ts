
export type TransactionType = 'sale' | 'expense' | 'salary' | 'credit';

export type PaymentMethod = 
  | 'bankily'      // بنكيلي
  | 'masrifi'      // مصرفي
  | 'sedad'        // السداد
  | 'click'        // كليك (Click)
  | 'amanty'       // أمانتي
  | 'cash'         // نقداً (كاش)
  | 'cheque'       // شيك بنكي
  | 'credit';      // آجل (كريدي)

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  sku: string; // رمز المنتج أو الباركود
  name: string; // اسم المادة أو المنتج
  category: string; // فئة المنتج
  unit: string; // وحدة القياس (قطعة، دراعة، كرتون، كيس/خنشة، متر، لتر، كغ، طن...)
  costPrice: number; // سعر التكلفة / الشراء (MRU)
  sellingPrice: number; // سعر البيع (MRU)
  quantity: number; // الكمية المتوفرة في المخزن
  minStockAlert: number; // حد التنبيه عند نقص المخزون
  warehouse: string; // اسم المخزن / المستودع
  supplierName?: string; // المورد المعتمد
  notes?: string;
  updatedAt?: string;
  createdAt?: string;
}

export type StockMovementType = 'in' | 'out' | 'damage' | 'adjustment' | 'transfer';

export interface StockMovement {
  id: string;
  itemId: string;
  itemName: string;
  type: StockMovementType;
  quantity: number;
  unitPrice?: number;
  totalValue?: number;
  date: string;
  referenceInvoice?: string;
  reason?: string;
  notes?: string;
}

export type PaymentStatus = 'paid' | 'unpaid' | 'partially_paid';

export interface Sale extends Transaction {
  type: 'sale';
  quantity: number;
  unitPrice: number;
  category: string;
  customerName?: string;
  customerPhone?: string;
  invoiceNumber?: string;
  inventoryItemId?: string; // ربط بالمخزن لخصم الكمية تلقائياً
  paymentStatus?: PaymentStatus; // حالة السداد (مسددة، غير مسددة كدين لنا، مسددة جزئياً)
  paidAmount?: number; // المبلغ المسدد فعلياً من الفاتورة
  dueDate?: string; // تاريخ الاستحقاق لسداد الدين
  linkedCreditId?: string; // معرف سجل الدين المرتبط بدفتر الديون
}

export interface Expense extends Transaction {
  type: 'expense';
  category: string; // صوملك، سندر، إيجار، نقل، اتصالات...
  supplierName?: string;
}

export interface SalaryPayment extends Transaction {
  type: 'salary';
  employeeName: string;
  jobTitle: string;
  month: string;
  daysWorked?: number;
}

export interface CreditRecord extends Transaction {
  type: 'credit';
  customerOrSupplierName: string;
  phone?: string;
  creditType: 'receivable' | 'payable'; // دين لنا (على زبون) أو دين علينا (لمورد)
  dueDate?: string;
  paidAmount: number; // المبلغ المسدد حتى الآن
  status: 'pending' | 'partially_paid' | 'paid';
  linkedSaleId?: string; // ربط بمبيعة أو فاتورة محددة
  invoiceNumber?: string; // رقم الفاتورة المرتبطة إن وجدت
}

export type AnyTransaction = Sale | Expense | SalaryPayment | CreditRecord;

export interface StoreProfile {
  id: string;
  name: string;
  activity?: string; // النشاط التجاري
  logoUrl?: string; // صورة الشعار
  logoEmoji?: string; // رمز تعبيري للشعار
  phone: string; // رقم الهاتف الرئيسي
  phoneSecondary?: string; // رقم هاتف إضافي
  whatsapp?: string; // رقم الواتساب
  bankilyPhone?: string; // رقم بنكيلي / مصرفي للدفع
  email?: string; // البريد الإلكتروني
  city: string; // المدينة / الولاية
  address: string; // العنوان بالتفصيل
  nif?: string; // الرقم الضريبي NIF
  rc?: string;  // السجل التجاري RC
  defaultPaymentMethod?: PaymentMethod;
  currencyDisplay: 'mru' | 'both'; // MRU فقط أو MRU + الأوقية القديمة MRO
  invoicePrefix?: string; // بادئة الفواتير مثل INV
  invoiceFooter?: string; // نص أسفل الفاتورة
  isDefault?: boolean; // المؤسسة الافتراضية النشطة
  createdAt?: string;
}

export interface AppUser {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'manager' | 'cashier';
  password: string;
  avatarEmoji?: string;
}

export interface SecuritySettings {
  isAuthEnabled: boolean;
  rememberUsername?: string;
  lastLoginDate?: string;
}

export interface AccountingState {
  transactions: AnyTransaction[];
  enterprises: StoreProfile[];
  activeEnterpriseId: string;
  inventory?: InventoryItem[];
  stockMovements?: StockMovement[];
}


