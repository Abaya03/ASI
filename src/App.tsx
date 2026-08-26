import React, { useState, useEffect, FormEvent } from 'react';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  LayoutDashboard, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  FileText, 
  Printer, 
  Coins, 
  Building2, 
  Pencil, 
  Eye, 
  Sparkles, 
  Phone, 
  MapPin, 
  Wallet, 
  Clock, 
  ShieldCheck, 
  Layers,
  Search,
  Filter,
  Settings,
  ChevronDown,
  CreditCard,
  Building,
  Boxes,
  PackagePlus,
  AlertTriangle,
  Warehouse,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  Lock,
  LogOut,
  KeyRound
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AnyTransaction, 
  Sale, 
  Expense, 
  SalaryPayment, 
  CreditRecord, 
  StoreProfile, 
  PaymentMethod,
  PaymentStatus,
  InventoryItem,
  StockMovement,
  AppUser
} from './types';
import { 
  PAYMENT_METHODS, 
  MAURITANIAN_EXPENSE_CATEGORIES, 
  MAURITANIAN_SALES_CATEGORIES, 
  formatMRU, 
  formatMRO, 
  getPaymentMethodInfo,
  toLatinDigits, 
  parseLatinNumber,
  formatDateLatin
} from './utils/currency';
import { PaymentMethodBadge } from './components/PaymentMethodBadge';
import { CurrencyConverterModal } from './components/CurrencyConverterModal';
import { StoreProfileModal } from './components/StoreProfileModal';
import { MauritanianInvoiceModal } from './components/MauritanianInvoiceModal';
import { MonthlyCharts } from './components/MonthlyCharts';
import { CreditManagement } from './components/CreditManagement';
import { EditModal } from './components/EditModal';
import { SettingsView } from './components/SettingsView';
import { InventoryManagement } from './components/InventoryManagement';
import { OpeningAuthScreen } from './components/OpeningAuthScreen';

const DEFAULT_USERS: AppUser[] = [
  {
    id: 'u_admin_abaya',
    username: 'Abaya',
    name: 'Brahim Med Moustapha',
    role: 'admin',
    password: 'medlemin',
    avatarEmoji: '👑'
  }
];

const DEFAULT_ENTERPRISES: StoreProfile[] = [
  {
    id: 'ent_salam_1',
    name: 'مؤسسة السلام للتجارة العامة',
    activity: 'تجارة عامة واستيراد وتصدير',
    logoEmoji: '🏢',
    phone: '22 33 44 55',
    phoneSecondary: '45 22 11 00',
    whatsapp: '22 33 44 55',
    bankilyPhone: '36 44 55 66',
    email: 'contact@salam-trading.mr',
    city: 'نواكشوط - تفرغ زينة',
    address: 'شارع المختار ولد داداه - سوق العاصمة',
    nif: '08492018',
    rc: '1240/2023',
    currencyDisplay: 'both',
    defaultPaymentMethod: 'bankily',
    invoicePrefix: 'INV',
    invoiceFooter: 'شكراً لتعاملكم معنا • البضاعة المباعة لا ترد ولا تستبدل بعد 3 أيام',
    isDefault: true,
    createdAt: '01/01/2024'
  }
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: 'inv_1',
    sku: 'DR-201',
    name: 'دراعات أزبي موريتانية فاخرة (مطرزة)',
    category: 'أقمشة ودراعات وملابس تقليدية',
    unit: 'دراعة / ثوب',
    costPrice: 3200,
    sellingPrice: 4800,
    quantity: 18,
    minStockAlert: 5,
    warehouse: 'المخزن الرئيسي - تفرغ زينة',
    supplierName: 'مشغل الأصالة للزي التقليدي',
    notes: 'تطريز يدوي ممتاز وجودة قماش راقية',
    updatedAt: '20/05/2024',
    createdAt: '01/01/2024'
  },
  {
    id: 'inv_2',
    sku: 'RIC-50',
    name: 'أرز موريتاني فاخر (خنشة 50 كغ)',
    category: 'أرز، سكر، زيوت ومواد غذائية',
    unit: 'خنشة / كيس (50 كغ)',
    costPrice: 1350,
    sellingPrice: 1550,
    quantity: 65,
    minStockAlert: 15,
    warehouse: 'مستودع كرفور مدريد',
    supplierName: 'شركة تزويد الأرز بروصو',
    notes: 'إنتاج محلي درجة أولى',
    updatedAt: '18/05/2024',
    createdAt: '01/01/2024'
  },
  {
    id: 'inv_3',
    sku: 'OIL-20',
    name: 'زيت طهي عافية (بيدون 20 لتر)',
    category: 'أرز، سكر، زيوت ومواد غذائية',
    unit: 'لتر / بيدون (Litre)',
    costPrice: 1100,
    sellingPrice: 1280,
    quantity: 40,
    minStockAlert: 10,
    warehouse: 'المخزن الرئيسي - تفرغ زينة',
    supplierName: 'مؤسسة الأغذية المتحدة',
    updatedAt: '15/05/2024',
    createdAt: '01/01/2024'
  },
  {
    id: 'inv_4',
    sku: 'TEA-ACH',
    name: 'شاي أخضر صيني فاخر (عاشوراء - كرتون)',
    category: 'شاي أخضر ولوازم الأتاي الموريتاني',
    unit: 'كرتون (Carton)',
    costPrice: 2200,
    sellingPrice: 2600,
    quantity: 28,
    minStockAlert: 8,
    warehouse: 'محل سوق العاصمة (كابيتال)',
    supplierName: 'مؤسسة شاي البركة',
    notes: 'شاي أصيل سريع البيع',
    updatedAt: '22/05/2024',
    createdAt: '01/01/2024'
  },
  {
    id: 'inv_5',
    sku: 'CEM-TON',
    name: 'إسمنت بورتلاند مقاوم (طن)',
    category: 'مواد بناء، إسمنت وحديد تسليح',
    unit: 'طن (Tonne)',
    costPrice: 4800,
    sellingPrice: 5400,
    quantity: 24,
    minStockAlert: 5,
    warehouse: 'مستودع الميناء المستقل (PANPA)',
    supplierName: 'مصنع إسمنت الساحل',
    updatedAt: '10/05/2024',
    createdAt: '01/01/2024'
  },
  {
    id: 'inv_6',
    sku: 'SP-FILT',
    name: 'فلتر زيت شاحنات مان MAN وفولفو',
    category: 'قطع غيار شاحنات وسيارات ومعدات',
    unit: 'قطعة (Pièce)',
    costPrice: 650,
    sellingPrice: 950,
    quantity: 3,
    minStockAlert: 5,
    warehouse: 'مستودع كرفور مدريد',
    supplierName: 'شركة استيراد قطع الغيار الألمانية',
    notes: 'مخزون منخفض - يلزم الطلب قريباً',
    updatedAt: '23/05/2024',
    createdAt: '01/01/2024'
  }
];

const DEFAULT_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov_1',
    itemId: 'inv_1',
    itemName: 'دراعات أزبي موريتانية فاخرة (مطرزة)',
    type: 'in',
    quantity: 20,
    unitPrice: 3200,
    totalValue: 64000,
    date: '15/05/2024',
    reason: 'شحنة استلام من مشغل التطريز',
    referenceInvoice: 'BL-102'
  },
  {
    id: 'mov_2',
    itemId: 'inv_1',
    itemName: 'دراعات أزبي موريتانية فاخرة (مطرزة)',
    type: 'out',
    quantity: 2,
    unitPrice: 4800,
    totalValue: 9600,
    date: '20/05/2024',
    reason: 'مبيعات للعميل سيد أحمد ولد محمد',
    referenceInvoice: 'INV-240501'
  },
  {
    id: 'mov_3',
    itemId: 'inv_2',
    itemName: 'أرز موريتاني فاخر (خنشة 50 كغ)',
    type: 'in',
    quantity: 100,
    unitPrice: 1350,
    totalValue: 135000,
    date: '10/05/2024',
    reason: 'شحنة توريد من مزارع روصو',
    referenceInvoice: 'BL-445'
  },
  {
    id: 'mov_4',
    itemId: 'inv_2',
    itemName: 'أرز موريتاني فاخر (خنشة 50 كغ)',
    type: 'out',
    quantity: 35,
    unitPrice: 1550,
    totalValue: 54250,
    date: '18/05/2024',
    reason: 'توزيع وصرف للمحلات والمستهلكين',
    referenceInvoice: 'INV-240508'
  }
];

const INITIAL_TRANSACTIONS: AnyTransaction[] = [
  {
    id: 's_1',
    type: 'sale',
    description: 'دراعات أزبي موريتانية فاخرة (مطرزة)',
    category: 'أقمشة ودراعات وملابس تقليدية',
    quantity: 4,
    unitPrice: 3500,
    amount: 14000,
    date: '20/05/2024',
    paymentMethod: 'bankily',
    customerName: 'سيد أحمد ولد محمد',
    customerPhone: '22110044',
    invoiceNumber: 'INV-240501',
    inventoryItemId: 'inv_1',
    paymentStatus: 'paid',
    paidAmount: 14000
  },
  {
    id: 's_2',
    type: 'sale',
    description: 'توريد قطع غيار ومعدات شاحنات',
    category: 'قطع غيار ومعدات',
    quantity: 1,
    unitPrice: 28000,
    amount: 28000,
    date: '22/05/2024',
    paymentMethod: 'masrifi',
    customerName: 'شركة النقل الموريتاني',
    invoiceNumber: 'INV-240502',
    paymentStatus: 'paid',
    paidAmount: 28000
  },
  {
    id: 's_3',
    type: 'sale',
    description: 'شاي أخضر صيني فاخر (عاشوراء - كرتون)',
    category: 'شاي أخضر ولوازم الأتاي الموريتاني',
    quantity: 3,
    unitPrice: 2600,
    amount: 7800,
    date: '19/05/2024',
    paymentMethod: 'credit',
    customerName: 'محمد لمين ولد الشيخ',
    customerPhone: '36445566',
    invoiceNumber: 'INV-240503',
    inventoryItemId: 'inv_4',
    paymentStatus: 'unpaid',
    paidAmount: 0,
    dueDate: '05/06/2024',
    linkedCreditId: 'cred_inv_s3'
  },
  {
    id: 'cred_inv_s3',
    type: 'credit',
    description: 'فاتورة مبيعات INV-240503 - شاي أخضر صيني فاخر',
    customerOrSupplierName: 'محمد لمين ولد الشيخ',
    phone: '36445566',
    creditType: 'receivable',
    amount: 7800,
    paidAmount: 0,
    date: '19/05/2024',
    dueDate: '05/06/2024',
    status: 'pending',
    linkedSaleId: 's_3',
    invoiceNumber: 'INV-240503'
  },
  {
    id: 'e_1',
    type: 'expense',
    description: 'تسديد فاتورة الكهرباء صوملك',
    category: 'فاتورة صوملك (Somelec - كهرباء)',
    amount: 3450,
    date: '21/05/2024',
    paymentMethod: 'bankily'
  },
  {
    id: 'e_2',
    type: 'expense',
    description: 'شحن بضائع من ميناء نواكشوط المستقل',
    category: 'شحن ونقل بضائع (نواكشوط / الداخل)',
    amount: 5000,
    date: '23/05/2024',
    paymentMethod: 'cash'
  },
  {
    id: 'sal_1',
    type: 'salary',
    description: 'راتب المحاسب والمشرف العام',
    employeeName: 'المختار ولد اعلي',
    jobTitle: 'مدير المحاسبة والمبيعات',
    month: 'مايو 2024',
    amount: 15000,
    date: '25/05/2024',
    paymentMethod: 'bankily'
  },
  {
    id: 'cred_1',
    type: 'credit',
    description: 'بضاعة آجلة (كريدي زبون دائم)',
    customerOrSupplierName: 'محمد لمين ولد الشيخ',
    phone: '36445566',
    creditType: 'receivable',
    amount: 8500,
    paidAmount: 2000,
    date: '18/05/2024',
    dueDate: 'نهاية الشهر',
    status: 'partially_paid'
  }
];

export function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'sales' | 'expenses' | 'salaries' | 'credits' | 'reports' | 'settings'>('dashboard');

  // Transactions State
  const [transactions, setTransactions] = useState<AnyTransaction[]>(() => {
    const saved = localStorage.getItem('mrt_accounting_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  // Multiple Enterprises State
  const [enterprises, setEnterprises] = useState<StoreProfile[]>(() => {
    const saved = localStorage.getItem('mrt_enterprises');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Error loading enterprises', e);
      }
    }
    const oldSavedProfile = localStorage.getItem('mrt_store_profile');
    if (oldSavedProfile) {
      try {
        const oldP = JSON.parse(oldSavedProfile);
        return [{
          id: 'ent_legacy_' + Date.now(),
          ...oldP,
          activity: oldP.activity || 'تجارة عامة وخدمات',
          logoEmoji: oldP.logoEmoji || '🏢',
          isDefault: true,
          createdAt: new Date().toLocaleDateString('ar-MR')
        }];
      } catch (e) {
        console.error('Error migrating old profile', e);
      }
    }
    return DEFAULT_ENTERPRISES;
  });

  const [activeEnterpriseId, setActiveEnterpriseId] = useState<string>(() => {
    const saved = localStorage.getItem('mrt_active_enterprise_id');
    if (saved) return saved;
    const def = enterprises.find(e => e.isDefault) || enterprises[0];
    return def ? def.id : 'ent_salam_1';
  });

  // Inventory Management State
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('mrt_inventory');
    return saved ? JSON.parse(saved) : DEFAULT_INVENTORY;
  });

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    const saved = localStorage.getItem('mrt_stock_movements');
    return saved ? JSON.parse(saved) : DEFAULT_STOCK_MOVEMENTS;
  });

  // Modals & UI States
  const [showConverter, setShowConverter] = useState(false);
  const [showEnterpriseDropdown, setShowEnterpriseDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<AnyTransaction | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Sale | null>(null);

  // Quick Settlement Modal for Sales
  const [settlingSale, setSettlingSale] = useState<Sale | null>(null);
  const [settleAmountInput, setSettleAmountInput] = useState<string>('');

  // Sales list filters
  const [salesFilterStatus, setSalesFilterStatus] = useState<'all' | 'paid' | 'unpaid' | 'partially_paid'>('all');
  const [salesSearchQuery, setSalesSearchQuery] = useState('');

  // User Accounts & Authentication State
  const [users, setUsers] = useState<AppUser[]>(() => {
    const saved = localStorage.getItem('mrt_app_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasAbaya = parsed.some((u: AppUser) => u.username?.toLowerCase() === 'abaya');
          if (!hasAbaya) {
            const filtered = parsed.filter((u: AppUser) => u.username !== 'admin');
            return [DEFAULT_USERS[0], ...filtered];
          }
          return parsed;
        }
      } catch (e) {
        console.error('Error loading users', e);
      }
    }
    return DEFAULT_USERS;
  });

  const [isAuthEnabled, setIsAuthEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('mrt_auth_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const authEnabled = localStorage.getItem('mrt_auth_enabled');
    const isEnabled = authEnabled !== null ? authEnabled === 'true' : true;
    return !isEnabled;
  });

  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    return DEFAULT_USERS[0];
  });

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('mrt_accounting_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('mrt_enterprises', JSON.stringify(enterprises));
  }, [enterprises]);

  useEffect(() => {
    localStorage.setItem('mrt_active_enterprise_id', activeEnterpriseId);
  }, [activeEnterpriseId]);

  useEffect(() => {
    localStorage.setItem('mrt_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('mrt_stock_movements', JSON.stringify(stockMovements));
  }, [stockMovements]);

  useEffect(() => {
    localStorage.setItem('mrt_app_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('mrt_auth_enabled', String(isAuthEnabled));
  }, [isAuthEnabled]);

  const handleLoginSuccess = (user: AppUser) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLockApp = () => {
    setIsAuthenticated(false);
  };

  const handleLogout = () => {
    setIsAuthEnabled(true);
    setIsAuthenticated(false);
    setShowUserMenu(false);
  };

  const handleSaveUser = (userToSave: AppUser) => {
    setUsers(prev => {
      const idx = prev.findIndex(u => u.id === userToSave.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = userToSave;
        return next;
      }
      return [...prev, userToSave];
    });
  };

  const handleDeleteUser = (userId: string) => {
    if (users.length <= 1) {
      alert("لا يمكن حذف المستخدم الوحيد المتبقي في النظام!");
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  // Active Enterprise helper
  const activeEnterprise = enterprises.find(e => e.id === activeEnterpriseId) || enterprises[0] || DEFAULT_ENTERPRISES[0];

  const handleSelectActiveEnterprise = (id: string) => {
    setActiveEnterpriseId(id);
    setShowEnterpriseDropdown(false);
  };

  const handleSaveEnterprise = (updated: StoreProfile) => {
    setEnterprises(prev => {
      const exists = prev.some(e => e.id === updated.id);
      if (exists) {
        return prev.map(e => e.id === updated.id ? updated : e);
      } else {
        return [...prev, updated];
      }
    });
  };

  const handleDeleteEnterprise = (id: string) => {
    if (enterprises.length <= 1) {
      alert("لا يمكن حذف المؤسسة الوحيدة المتبقية!");
      return;
    }
    setEnterprises(prev => prev.filter(e => e.id !== id));
    if (activeEnterpriseId === id) {
      const remaining = enterprises.filter(e => e.id !== id);
      setActiveEnterpriseId(remaining[0].id);
    }
  };

  // Inventory Handlers
  const handleAddItem = (item: InventoryItem) => {
    setInventory(prev => [item, ...prev]);
  };

  const handleUpdateItem = (updated: InventoryItem) => {
    setInventory(prev => prev.map(item => item.id === updated.id ? updated : item));
  };

  const handleDeleteItem = (id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const handleAddMovement = (movement: StockMovement) => {
    setStockMovements(prev => [movement, ...prev]);
  };

  // Transaction Actions (with automatic synchronization between Sales and Debt Ledger)
  const addTransaction = (t: AnyTransaction) => {
    if (t.type === 'sale') {
      const sale = { ...t } as Sale;
      const isCreditMethod = sale.paymentMethod === 'credit';
      const status: PaymentStatus = sale.paymentStatus || (isCreditMethod ? 'unpaid' : 'paid');
      const paid = sale.paidAmount !== undefined ? sale.paidAmount : (status === 'paid' ? sale.amount : 0);
      const remaining = Math.max(0, sale.amount - paid);

      sale.paymentStatus = status;
      sale.paidAmount = paid;

      // If unpaid or partially paid, create linked CreditRecord in Debt Ledger
      if (status !== 'paid' || remaining > 0) {
        const creditId = 'cred_' + Date.now();
        const creditRecord: CreditRecord = {
          id: creditId,
          type: 'credit',
          amount: sale.amount,
          paidAmount: paid,
          description: `فاتورة مبيعات ${sale.invoiceNumber || ''} - ${sale.description}`,
          customerOrSupplierName: sale.customerName?.trim() || 'عميل آجل',
          phone: sale.customerPhone?.trim(),
          creditType: 'receivable', // دين لنا على الزبون
          date: sale.date || formatDateLatin(),
          dueDate: sale.dueDate,
          status: remaining <= 0 ? 'paid' : (paid > 0 ? 'partially_paid' : 'pending'),
          linkedSaleId: sale.id,
          invoiceNumber: sale.invoiceNumber
        };
        sale.linkedCreditId = creditId;
        setTransactions(prev => [sale, creditRecord, ...prev]);
      } else {
        setTransactions(prev => [sale, ...prev]);
      }

      // Warehouse Inventory deduction on sale
      const targetItem = inventory.find(i => 
        (sale.inventoryItemId && i.id === sale.inventoryItemId) || 
        i.name.trim() === sale.description.trim()
      );

      if (targetItem) {
        const newQty = Math.max(0, targetItem.quantity - sale.quantity);
        handleUpdateItem({
          ...targetItem,
          quantity: newQty,
          updatedAt: formatDateLatin()
        });

        handleAddMovement({
          id: 'mov_' + Date.now(),
          itemId: targetItem.id,
          itemName: targetItem.name,
          type: 'out',
          quantity: sale.quantity,
          unitPrice: sale.unitPrice,
          totalValue: sale.amount,
          date: sale.date || formatDateLatin(),
          referenceInvoice: sale.invoiceNumber,
          reason: `بيع مباشر لفاتورة ${sale.invoiceNumber || ''} للعميل ${sale.customerName || 'عام'}`
        });
      }
    } else {
      setTransactions(prev => [t, ...prev]);
    }
  };

  const updateTransaction = (updated: AnyTransaction) => {
    setTransactions(prev => {
      let next = [...prev];

      if (updated.type === 'sale') {
        const sale = updated as Sale;
        const paid = sale.paidAmount !== undefined ? sale.paidAmount : (sale.paymentStatus === 'paid' ? sale.amount : 0);
        const status = paid >= sale.amount ? 'paid' : (paid > 0 ? 'partially_paid' : 'unpaid');
        const remaining = Math.max(0, sale.amount - paid);
        sale.paymentStatus = status;
        sale.paidAmount = paid;

        // Check if there is already a linked credit record
        const linkedCreditIndex = next.findIndex(t => 
          t.type === 'credit' && (
            (t as CreditRecord).linkedSaleId === sale.id || 
            t.id === sale.linkedCreditId
          )
        );

        if (linkedCreditIndex >= 0) {
          const oldCredit = next[linkedCreditIndex] as CreditRecord;
          const updatedCredit: CreditRecord = {
            ...oldCredit,
            amount: sale.amount,
            paidAmount: paid,
            customerOrSupplierName: sale.customerName?.trim() || oldCredit.customerOrSupplierName,
            phone: sale.customerPhone?.trim() || oldCredit.phone,
            dueDate: sale.dueDate || oldCredit.dueDate,
            invoiceNumber: sale.invoiceNumber || oldCredit.invoiceNumber,
            description: `فاتورة مبيعات ${sale.invoiceNumber || ''} - ${sale.description}`,
            status: remaining <= 0 ? 'paid' : (paid > 0 ? 'partially_paid' : 'pending')
          };
          next[linkedCreditIndex] = updatedCredit;
        } else if (status !== 'paid' || remaining > 0) {
          // If none existed but now it is unpaid, create a new linked credit record
          const creditId = 'cred_' + Date.now();
          const newCredit: CreditRecord = {
            id: creditId,
            type: 'credit',
            amount: sale.amount,
            paidAmount: paid,
            description: `فاتورة مبيعات ${sale.invoiceNumber || ''} - ${sale.description}`,
            customerOrSupplierName: sale.customerName?.trim() || 'عميل آجل',
            phone: sale.customerPhone?.trim(),
            creditType: 'receivable',
            date: sale.date || formatDateLatin(),
            dueDate: sale.dueDate,
            status: remaining <= 0 ? 'paid' : (paid > 0 ? 'partially_paid' : 'pending'),
            linkedSaleId: sale.id,
            invoiceNumber: sale.invoiceNumber
          };
          sale.linkedCreditId = creditId;
          next.unshift(newCredit);
        }

        next = next.map(t => t.id === sale.id ? sale : t);
      } else if (updated.type === 'credit') {
        const credit = updated as CreditRecord;
        next = next.map(t => t.id === credit.id ? credit : t);

        // If this credit record is linked to a sale, sync back to that sale
        if (credit.linkedSaleId) {
          const saleIndex = next.findIndex(t => t.type === 'sale' && t.id === credit.linkedSaleId);
          if (saleIndex >= 0) {
            const oldSale = next[saleIndex] as Sale;
            const paid = credit.paidAmount || 0;
            const status: PaymentStatus = paid >= oldSale.amount ? 'paid' : (paid > 0 ? 'partially_paid' : 'unpaid');
            next[saleIndex] = {
              ...oldSale,
              paidAmount: paid,
              paymentStatus: status
            };
          }
        }
      } else {
        next = next.map(t => t.id === updated.id ? updated : t);
      }

      return next;
    });

    setEditingTransaction(null);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => {
      const target = prev.find(t => t.id === id);
      if (!target) return prev.filter(t => t.id !== id);

      if (target.type === 'sale') {
        const sale = target as Sale;
        // Also delete any linked credit record
        return prev.filter(t => t.id !== id && (t as any).linkedSaleId !== id && t.id !== sale.linkedCreditId);
      } else if (target.type === 'credit') {
        const credit = target as CreditRecord;
        // If it was linked to a sale, clean up the sale's paymentStatus
        return prev.filter(t => t.id !== id).map(t => {
          if (t.type === 'sale' && (t.id === credit.linkedSaleId || (t as Sale).linkedCreditId === credit.id)) {
            return {
              ...(t as Sale),
              linkedCreditId: undefined
            };
          }
          return t;
        });
      }

      return prev.filter(t => t.id !== id);
    });
  };

  // Quick Settlement of a Sale
  const handleOpenSaleSettlement = (sale: Sale) => {
    setSettlingSale(sale);
    const remaining = Math.max(0, sale.amount - (sale.paidAmount || 0));
    setSettleAmountInput(String(remaining));
  };

  const handleConfirmSaleSettlement = (e: FormEvent) => {
    e.preventDefault();
    if (!settlingSale) return;

    const entered = parseLatinNumber(settleAmountInput);
    const newPaidAmount = Math.min(settlingSale.amount, (settlingSale.paidAmount || 0) + entered);
    const newStatus: PaymentStatus = newPaidAmount >= settlingSale.amount ? 'paid' : (newPaidAmount > 0 ? 'partially_paid' : 'unpaid');

    const updatedSale: Sale = {
      ...settlingSale,
      paidAmount: newPaidAmount,
      paymentStatus: newStatus
    };

    updateTransaction(updatedSale);
    setSettlingSale(null);
    setSettleAmountInput('');
  };

  const handleResetData = () => {
    if (confirm("هل أنت متأكد من رغبتك في تصفير كافة العمليات والمعاملات؟")) {
      setTransactions([]);
    }
  };

  // Export / Import Handlers
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ 
      transactions, 
      enterprises, 
      activeEnterpriseId,
      inventory,
      stockMovements,
      exportedAt: new Date().toISOString()
    }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mrt_accounting_${activeEnterprise.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string);
          if (Array.isArray(parsed)) {
            setTransactions(parsed);
          } else if (parsed.transactions) {
            setTransactions(parsed.transactions);
            if (parsed.enterprises && Array.isArray(parsed.enterprises)) {
              setEnterprises(parsed.enterprises);
              if (parsed.activeEnterpriseId) {
                setActiveEnterpriseId(parsed.activeEnterpriseId);
              }
            }
            if (parsed.inventory && Array.isArray(parsed.inventory)) {
              setInventory(parsed.inventory);
            }
            if (parsed.stockMovements && Array.isArray(parsed.stockMovements)) {
              setStockMovements(parsed.stockMovements);
            }
          }
          alert("تم استيراد كافة البيانات والمؤسسات والمخازن بنجاح!");
        } catch (err) {
          alert("خطأ في قراءة ملف النسخة الاحتياطية");
        }
      };
    }
  };

  // Calculations
  const sales = transactions.filter(t => t.type === 'sale') as Sale[];
  const expenses = transactions.filter(t => t.type === 'expense') as Expense[];
  const salaries = transactions.filter(t => t.type === 'salary') as SalaryPayment[];
  const credits = transactions.filter(t => t.type === 'credit') as CreditRecord[];

  const totalSales = sales.reduce((acc, s) => acc + s.amount, 0);
  const totalSalesCollected = sales.reduce((acc, s) => {
    if (s.paidAmount !== undefined) return acc + s.paidAmount;
    if (s.paymentStatus === 'unpaid') return acc;
    return acc + s.amount;
  }, 0);

  const totalSalesDebtsReceivable = sales.reduce((acc, s) => {
    const paid = s.paidAmount !== undefined ? s.paidAmount : (s.paymentStatus === 'paid' ? s.amount : 0);
    return acc + Math.max(0, s.amount - paid);
  }, 0);

  const unpaidSalesCount = sales.filter(s => {
    const paid = s.paidAmount !== undefined ? s.paidAmount : (s.paymentStatus === 'paid' ? s.amount : 0);
    return (s.amount - paid) > 0;
  }).length;

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalSalaries = salaries.reduce((acc, s) => acc + s.amount, 0);
  const netBalance = totalSales - (totalExpenses + totalSalaries);

  const totalReceivableCredit = credits
    .filter(c => c.creditType === 'receivable')
    .reduce((acc, c) => acc + (c.amount - (c.paidAmount || 0)), 0);

  const unpaidCreditsCount = credits.filter(c => (c.amount - (c.paidAmount || 0)) > 0).length;

  // Inventory Quick Stats
  const totalInventoryCost = inventory.reduce((acc, i) => acc + (i.quantity * i.costPrice), 0);
  const lowStockCount = inventory.filter(i => i.quantity <= i.minStockAlert).length;

  // Filtered Sales
  const filteredSales = sales.filter(s => {
    const paid = s.paidAmount !== undefined ? s.paidAmount : (s.paymentStatus === 'paid' ? s.amount : 0);
    const remaining = Math.max(0, s.amount - paid);
    const status: PaymentStatus = remaining <= 0 ? 'paid' : (paid > 0 ? 'partially_paid' : 'unpaid');

    const matchesStatus = salesFilterStatus === 'all' || status === salesFilterStatus;
    const matchesSearch = 
      s.description.toLowerCase().includes(salesSearchQuery.toLowerCase()) ||
      (s.customerName && s.customerName.toLowerCase().includes(salesSearchQuery.toLowerCase())) ||
      (s.customerPhone && s.customerPhone.includes(salesSearchQuery)) ||
      (s.invoiceNumber && s.invoiceNumber.toLowerCase().includes(salesSearchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  // Group by months for chart
  const monthlyDataMap = new Map<string, { name: string; sales: number; expenses: number; salaries: number; sortKey: number }>();

  transactions.forEach(t => {
    let monthLabel = 'أخرى';
    let sortKey = 0;
    if (t.type === 'salary' && (t as SalaryPayment).month) {
      monthLabel = (t as SalaryPayment).month;
    } else if (t.date) {
      const parts = t.date.split('/');
      if (parts.length >= 2) {
        monthLabel = `${parts[1]}/${parts[2] || parts[0]}`;
        sortKey = parseInt(parts[2] || '0') * 100 + parseInt(parts[1] || '0');
      }
    }

    if (!monthlyDataMap.has(monthLabel)) {
      monthlyDataMap.set(monthLabel, { name: monthLabel, sales: 0, expenses: 0, salaries: 0, sortKey });
    }

    const current = monthlyDataMap.get(monthLabel)!;
    if (t.type === 'sale') current.sales += t.amount;
    if (t.type === 'expense') current.expenses += t.amount;
    if (t.type === 'salary') current.salaries += t.amount;
  });

  const chartData = Array.from(monthlyDataMap.values()).sort((a, b) => a.sortKey - b.sortKey);

  // If Authentication is enabled and user is not yet logged in, show the chic Opening / Auth Screen
  if (!isAuthenticated && isAuthEnabled) {
    return (
      <OpeningAuthScreen
        activeEnterprise={activeEnterprise}
        enterprises={enterprises}
        onSelectEnterprise={handleSelectActiveEnterprise}
        users={users}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-tajawal text-slate-900" dir="rtl">
      {/* Top Main Navigation */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-lg border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Store & App Branding with Enterprise Selector */}
            <div className="flex items-center gap-3">
              {/* Enterprise Logo / Avatar */}
              <div 
                onClick={() => setActiveTab('settings')}
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-md font-bold text-xl overflow-hidden border border-emerald-400/30 cursor-pointer hover:opacity-90 transition-opacity shrink-0"
                title="تعديل بيانات المؤسسة"
              >
                {activeEnterprise.logoUrl ? (
                  <img src={activeEnterprise.logoUrl} alt={activeEnterprise.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{activeEnterprise.logoEmoji || '🏢'}</span>
                )}
              </div>

              <div>
                {/* Enterprise Name & Switcher Trigger */}
                <div className="flex items-center gap-2 relative">
                  <h1 
                    onClick={() => setActiveTab('settings')}
                    className="font-extrabold text-base tracking-tight text-white hover:text-emerald-400 cursor-pointer transition-colors"
                  >
                    {activeEnterprise.name}
                  </h1>

                  {enterprises.length > 1 && (
                    <div className="relative">
                      <button
                        onClick={() => setShowEnterpriseDropdown(!showEnterpriseDropdown)}
                        className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 border border-slate-700 transition-all"
                        title="التبديل بين المؤسسات"
                      >
                        <ChevronDown size={13} className={`transition-transform ${showEnterpriseDropdown ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Dropdown Menu */}
                      {showEnterpriseDropdown && (
                        <div className="absolute top-full right-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 text-right space-y-1">
                          <div className="text-[10px] font-bold text-slate-400 px-2 py-1 border-b border-slate-700 mb-1">
                            المؤسسات المسجلة ({enterprises.length})
                          </div>
                          {enterprises.map(ent => (
                            <button
                              key={ent.id}
                              onClick={() => handleSelectActiveEnterprise(ent.id)}
                              className={`w-full p-2 rounded-xl text-xs flex items-center gap-2.5 transition-all text-right ${
                                ent.id === activeEnterpriseId 
                                  ? 'bg-emerald-600 text-white font-bold' 
                                  : 'text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              <span className="text-base">{ent.logoEmoji || '🏢'}</span>
                              <div className="overflow-hidden flex-1">
                                <div className="truncate font-bold">{ent.name}</div>
                                <div className="text-[10px] opacity-75 font-mono truncate">{ent.city}</div>
                              </div>
                            </button>
                          ))}
                          <div className="pt-1 border-t border-slate-700">
                            <button
                              onClick={() => {
                                setShowEnterpriseDropdown(false);
                                setActiveTab('settings');
                              }}
                              className="w-full py-1.5 px-2 rounded-xl text-center text-xs font-bold text-emerald-400 hover:bg-slate-700 transition-all flex items-center justify-center gap-1"
                            >
                              <Plus size={13} />
                              إضافة مؤسسة جديدة
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    السوق الموريتاني
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                  <span className="flex items-center gap-1">
                    <MapPin size={11} className="text-emerald-400" />
                    {activeEnterprise.city}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Phone size={11} className="text-emerald-400" />
                    {activeEnterprise.phone}
                  </span>
                  {activeEnterprise.bankilyPhone && (
                    <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                      بنكيلي: {activeEnterprise.bankilyPhone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions & Tools */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Active User Profile Pill & Dropdown Menu */}
              {currentUser && (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700/90 hover:border-emerald-500/50 rounded-xl text-xs text-slate-200 transition-all active:scale-95 shadow-xs group"
                    title="الحساب النشط • اضغط لعرض التفاصيل وتسجيل الخروج"
                  >
                    <span className="w-5 h-5 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs font-bold">
                      {currentUser.avatarEmoji || '👑'}
                    </span>
                    <div className="text-right hidden sm:block">
                      <div className="font-bold text-slate-100 text-xs leading-none truncate max-w-[130px]">
                        {currentUser.name}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono leading-none mt-0.5">
                        @{currentUser.username}
                      </div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium border border-emerald-500/30">
                      {currentUser.role === 'admin' ? 'مدير' : currentUser.role === 'manager' ? 'مشرف' : 'كاشير'}
                    </span>
                    <ChevronDown size={13} className={`text-slate-400 group-hover:text-white transition-transform ${showUserMenu ? 'rotate-180 text-emerald-400' : ''}`} />
                  </button>

                  {/* User Account Popover Dropdown */}
                  {showUserMenu && (
                    <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-72 bg-slate-900/95 backdrop-blur-xl border border-slate-700/90 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                      {/* User Header Summary */}
                      <div className="flex items-center gap-3 p-2.5 bg-slate-950/70 rounded-xl border border-slate-800 mb-2.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/40 flex items-center justify-center text-lg shrink-0">
                          {currentUser.avatarEmoji || '👑'}
                        </div>
                        <div className="overflow-hidden text-right flex-1">
                          <div className="font-black text-slate-100 text-sm truncate">
                            {currentUser.name}
                          </div>
                          <div className="text-xs text-emerald-400 font-mono font-bold">
                            @{currentUser.username}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            الرتبة: <span className="text-slate-200 font-semibold">{currentUser.role === 'admin' ? 'مدير النظام (Admin)' : currentUser.role === 'manager' ? 'مشرف حسابات' : 'كاشير'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Info Row */}
                      <div className="px-2 py-1.5 text-[11px] text-slate-400 flex items-center justify-between border-b border-slate-800/80 mb-2">
                        <span>المؤسسة النشطة:</span>
                        <span className="font-bold text-slate-200 truncate max-w-[140px]">{activeEnterprise.name}</span>
                      </div>

                      {/* Menu Actions */}
                      <div className="space-y-1">
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            setActiveTab('settings');
                          }}
                          className="w-full px-3 py-2 text-right text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl flex items-center justify-between transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Settings size={14} className="text-emerald-400" />
                            <span>إدارة الحسابات والمستخدمين</span>
                          </span>
                          <span className="text-[10px] text-slate-500">الإعدادات</span>
                        </button>

                        <button
                          onClick={handleLogout}
                          className="w-full px-3 py-2 text-right text-xs font-bold text-rose-400 hover:text-rose-200 hover:bg-rose-500/15 border border-rose-500/20 hover:border-rose-500/40 rounded-xl flex items-center justify-between transition-all active:scale-95"
                        >
                          <span className="flex items-center gap-2">
                            <LogOut size={14} className="text-rose-400" />
                            <span>تسجيل الخروج (Déconnexion)</span>
                          </span>
                          <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-mono">قفل الجلسة</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Currency Converter Quick Tool */}
              <button 
                onClick={() => setShowConverter(true)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
                title="محول الأوقية الجديدة والقديمة"
              >
                <Coins size={14} className="text-amber-400" />
                <span className="hidden sm:inline">محول الأوقية</span>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.2 rounded font-mono">MRU↔MRO</span>
              </button>

              {/* Settings Tab Button */}
              <button 
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs ${
                  activeTab === 'settings' 
                    ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/40' 
                    : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white'
                }`}
                title="قائمة الإعدادات وإدارة المؤسسات والمستخدمين"
              >
                <Settings size={14} className={activeTab === 'settings' ? 'text-white' : 'text-emerald-400'} />
                <span>الإعدادات والمؤسسات</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs Bar */}
          <nav className="flex items-center gap-1.5 mt-3 overflow-x-auto custom-scrollbar pt-1.5 border-t border-slate-800/80 pb-0.5">
            <NavTab 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
              icon={<LayoutDashboard size={15} />} 
              label="لوحة التحكم" 
            />
            <NavTab 
              active={activeTab === 'inventory'} 
              onClick={() => setActiveTab('inventory')} 
              icon={<Boxes size={15} />} 
              label="المخزن والمستودع" 
              badge={lowStockCount > 0 ? `${lowStockCount} ناقص` : inventory.length > 0 ? inventory.length : null}
            />
            <NavTab 
              active={activeTab === 'sales'} 
              onClick={() => setActiveTab('sales')} 
              icon={<TrendingUp size={15} />} 
              label="المبيعات والفواتير" 
              badge={sales.length > 0 ? sales.length : null}
            />
            <NavTab 
              active={activeTab === 'expenses'} 
              onClick={() => setActiveTab('expenses')} 
              icon={<TrendingDown size={15} />} 
              label="المصاريف" 
              badge={expenses.length > 0 ? expenses.length : null}
            />
            <NavTab 
              active={activeTab === 'salaries'} 
              onClick={() => setActiveTab('salaries')} 
              icon={<Users size={15} />} 
              label="الرواتب والعمال" 
              badge={salaries.length > 0 ? salaries.length : null}
            />
            <NavTab 
              active={activeTab === 'credits'} 
              onClick={() => setActiveTab('credits')} 
              icon={<Clock size={15} />} 
              label="دفتر الديون" 
              badge={unpaidCreditsCount > 0 ? unpaidCreditsCount : null}
            />
            <NavTab 
              active={activeTab === 'reports'} 
              onClick={() => setActiveTab('reports')} 
              icon={<FileText size={15} />} 
              label="التقارير والكشوفات" 
            />
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full space-y-6">
        {/* Global Financial KPI Cards */}
        {activeTab !== 'settings' && activeTab !== 'inventory' && (
          <section className="summary-grid no-print">
            <StatCard 
              title="إجمالي المبيعات" 
              subtitle="المداخيل الإجمالية للفترة"
              value={totalSales} 
              type="sales" 
              showOld={activeEnterprise.currencyDisplay === 'both'}
              icon={<TrendingUp size={18} />}
            />
            <StatCard 
              title="المصاريف والتكاليف" 
              subtitle="مصاريف التشغيل والمشتريات"
              value={totalExpenses} 
              type="expenses" 
              showOld={activeEnterprise.currencyDisplay === 'both'}
              icon={<TrendingDown size={18} />}
            />
            <StatCard 
              title="الرواتب والأجور" 
              subtitle="مستحقات العمال والموظفين"
              value={totalSalaries} 
              type="salaries" 
              showOld={activeEnterprise.currencyDisplay === 'both'}
              icon={<Users size={18} />}
            />
            <StatCard 
              title="صافي الأرباح المحققة" 
              subtitle="الفائض الصافي بعد النفقات"
              value={netBalance} 
              type="balance" 
              showOld={activeEnterprise.currencyDisplay === 'both'}
              icon={<Sparkles size={18} />}
            />
          </section>
        )}

        {/* Tab 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6"
          >
            {/* Visual Recharts */}
            <MonthlyCharts monthlyData={chartData} transactions={transactions} />

            {/* Quick Panes for Activity and Inventory */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Inventory Quick Overview Pane */}
              <div className="pane">
                <div className="pane-header">
                  <div className="pane-title">
                    <Boxes size={16} className="text-emerald-600" />
                    <span>حالة المخزن والبضائع</span>
                  </div>
                  <button 
                    onClick={() => setActiveTab('inventory')}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    إدارة المخزن
                  </button>
                </div>
                <div className="p-4 space-y-3 text-xs">
                  <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                    <span className="text-emerald-900 font-bold">قيمة المخزون (بالتكلفة):</span>
                    <span className="font-mono font-bold text-emerald-700 text-sm">{formatMRU(totalInventoryCost)} MRU</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-slate-500 text-[11px] block">الأصناف المسجلة</span>
                      <span className="font-mono font-bold text-slate-800 text-sm">{inventory.length} صنف</span>
                    </div>
                    <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200">
                      <span className="text-rose-600 text-[11px] block">نواقص المخزون</span>
                      <span className="font-mono font-bold text-rose-700 text-sm">{lowStockCount} مادة</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('inventory')}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                  >
                    فتح قائمة المخزن والجرد
                  </button>
                </div>
              </div>

              {/* Recent Sales */}
              <div className="pane">
                <div className="pane-header">
                  <div className="pane-title">
                    <TrendingUp size={16} className="text-emerald-600" />
                    <span>آخر المبيعات والفواتير</span>
                  </div>
                  <button 
                    onClick={() => setActiveTab('sales')}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    عرض الكل
                  </button>
                </div>
                <div className="p-2 space-y-1.5 overflow-y-auto max-h-72 custom-scrollbar">
                  {sales.slice(0, 5).map(s => {
                    const paid = s.paidAmount !== undefined ? s.paidAmount : (s.paymentStatus === 'paid' ? s.amount : 0);
                    const isUnpaid = (s.amount - paid) > 0;
                    return (
                      <div key={s.id} className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-all flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-800 line-clamp-1">{s.description}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <PaymentMethodBadge method={s.paymentMethod} />
                            <span className="text-[10px] text-slate-400 font-mono">{s.date}</span>
                            {isUnpaid ? (
                              <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded font-bold">
                                دين: {formatMRU(s.amount - paid)}
                              </span>
                            ) : (
                              <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded font-bold">
                                مسدد
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="font-mono font-bold text-emerald-600">{formatMRU(s.amount)}</div>
                          <div className="flex items-center gap-1 mt-0.5 justify-end">
                            <button 
                              onClick={() => setViewingInvoice(s)} 
                              title="عرض الفاتورة"
                              className="text-slate-400 hover:text-emerald-700"
                            >
                              <Eye size={12} />
                            </button>
                            <button 
                              onClick={() => setEditingTransaction(s)} 
                              title="تعديل"
                              className="text-slate-400 hover:text-indigo-600"
                            >
                              <Pencil size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {sales.length === 0 && <p className="p-6 text-center text-slate-400 text-xs italic">لا توجد مبيعات</p>}
                </div>
              </div>

              {/* Recent Expenses */}
              <div className="pane">
                <div className="pane-header">
                  <div className="pane-title">
                    <TrendingDown size={16} className="text-rose-600" />
                    <span>آخر المصاريف</span>
                  </div>
                  <button 
                    onClick={() => setActiveTab('expenses')}
                    className="text-xs font-bold text-rose-700 hover:underline"
                  >
                    عرض الكل
                  </button>
                </div>
                <div className="p-2 space-y-1.5 overflow-y-auto max-h-72 custom-scrollbar">
                  {expenses.slice(0, 5).map(e => (
                    <div key={e.id} className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-all flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-800 line-clamp-1">{e.description}</div>
                        <div className="text-[10px] text-slate-400 line-clamp-1">{e.category}</div>
                      </div>
                      <div className="text-left">
                        <div className="font-mono font-bold text-rose-600">{formatMRU(e.amount)}</div>
                        <button 
                          onClick={() => setEditingTransaction(e)} 
                          className="text-slate-400 hover:text-indigo-600 mt-0.5"
                          title="تعديل"
                        >
                          <Pencil size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {expenses.length === 0 && <p className="p-6 text-center text-slate-400 text-xs italic">لا توجد مصاريف</p>}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 2: INVENTORY MANAGEMENT */}
        {activeTab === 'inventory' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }}
          >
            <InventoryManagement 
              inventory={inventory}
              stockMovements={stockMovements}
              profile={activeEnterprise}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onAddMovement={handleAddMovement}
            />
          </motion.div>
        )}

        {/* Tab 3: SALES & INVOICES */}
        {activeTab === 'sales' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <div className="lg:col-span-1">
              <SaleForm 
                onAdd={addTransaction} 
                inventory={inventory}
                defaultPayment={activeEnterprise.defaultPaymentMethod} 
                invoicePrefix={activeEnterprise.invoicePrefix}
              />
            </div>
            
            <div className="lg:col-span-2 space-y-4">
              {/* Sales Financial Summary Strip */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
                  <span className="text-[11px] text-slate-500 font-bold block">إجمالي المبيعات</span>
                  <span className="font-mono font-black text-slate-800 text-base">{formatMRU(totalSales)} MRU</span>
                  <span className="text-[10px] text-slate-400 block">{sales.length} فاتورة مسجلة</span>
                </div>
                <div className="bg-white p-3.5 rounded-2xl border border-emerald-200 shadow-xs">
                  <span className="text-[11px] text-emerald-700 font-bold block">المحصل الفعلي (المسدد)</span>
                  <span className="font-mono font-black text-emerald-600 text-base">{formatMRU(totalSalesCollected)} MRU</span>
                  <span className="text-[10px] text-emerald-600 block">نقداً وتطبيقات بنكية</span>
                </div>
                <div className="bg-white p-3.5 rounded-2xl border border-rose-200 shadow-xs">
                  <span className="text-[11px] text-rose-700 font-bold block">ديون الفواتير (في ذمة الزبائن)</span>
                  <span className="font-mono font-black text-rose-600 text-base">{formatMRU(totalSalesDebtsReceivable)} MRU</span>
                  <span className="text-[10px] text-rose-600 block">{unpaidSalesCount} فاتورة غير مسددة</span>
                </div>
              </div>

              {/* Filter and Search Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <Search size={15} className="text-slate-400" />
                  <input 
                    type="text"
                    value={salesSearchQuery}
                    onChange={(e) => setSalesSearchQuery(e.target.value)}
                    placeholder="بحث برقم الفاتورة، اسم الزبون، الهاتف، البيان..."
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter size={15} className="text-slate-400" />
                  <select
                    value={salesFilterStatus}
                    onChange={(e: any) => setSalesFilterStatus(e.target.value)}
                    className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none"
                  >
                    <option value="all">كل الفواتير ({sales.length})</option>
                    <option value="paid">المسددة بالكامل 🟢</option>
                    <option value="unpaid">غير المسددة (ديون لنا) 🔴</option>
                    <option value="partially_paid">المسددة جزئياً 🟡</option>
                  </select>
                </div>
              </div>

              {/* Sales Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="p-3.5">الفاتورة / التاريخ</th>
                        <th className="p-3.5">البيان والعميل</th>
                        <th className="p-3.5">طريقة الدفع</th>
                        <th className="p-3.5 text-center">الكمية</th>
                        <th className="p-3.5 text-left">الإجمالي (MRU)</th>
                        <th className="p-3.5 text-center">حالة السداد والدين</th>
                        <th className="p-3.5 text-center no-print">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSales.map((s) => {
                        const paid = s.paidAmount !== undefined ? s.paidAmount : (s.paymentStatus === 'paid' ? s.amount : 0);
                        const remaining = Math.max(0, s.amount - paid);
                        const isFullyPaid = remaining <= 0;
                        const isPartiallyPaid = paid > 0 && remaining > 0;

                        return (
                          <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-3.5 font-mono">
                              <span className="block font-bold text-emerald-700">{s.invoiceNumber || 'INV-000'}</span>
                              <span className="text-[10px] text-slate-400">{s.date}</span>
                            </td>

                            <td className="p-3.5">
                              <div className="font-bold text-slate-800">{s.description}</div>
                              {s.customerName && (
                                <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                                  <span>العميل: <strong>{s.customerName}</strong></span>
                                  {s.customerPhone && <span className="font-mono">({s.customerPhone})</span>}
                                </div>
                              )}
                              {s.dueDate && !isFullyPaid && (
                                <div className="text-[10px] text-rose-600 font-bold mt-0.5">
                                  استحقاق الدين: {s.dueDate}
                                </div>
                              )}
                            </td>

                            <td className="p-3.5">
                              <PaymentMethodBadge method={s.paymentMethod} />
                            </td>

                            <td className="p-3.5 text-center font-mono font-bold text-slate-700">
                              {s.quantity}
                            </td>

                            <td className="p-3.5 text-left font-mono font-bold text-slate-800 text-sm">
                              {formatMRU(s.amount)}
                            </td>

                            {/* Payment Status & Debt Sync Badge */}
                            <td className="p-3.5 text-center">
                              {isFullyPaid ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <CheckCircle2 size={11} />
                                  مسددة بالكامل
                                </span>
                              ) : isPartiallyPaid ? (
                                <div className="inline-flex flex-col items-center">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                                    <Clock size={10} />
                                    مسددة جزئياً
                                  </span>
                                  <span className="text-[9px] text-rose-600 font-mono font-bold mt-0.5">
                                    باقي دين: {formatMRU(remaining)} MRU
                                  </span>
                                </div>
                              ) : (
                                <div className="inline-flex flex-col items-center">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-300">
                                    <AlertCircle size={10} />
                                    غير مسددة (دين لنا)
                                  </span>
                                  <span className="text-[9px] text-rose-600 font-mono font-bold mt-0.5">
                                    دين كامل: {formatMRU(s.amount)} MRU
                                  </span>
                                </div>
                              )}
                            </td>

                            {/* Action Buttons */}
                            <td className="p-3.5 text-center no-print">
                              <div className="flex items-center justify-center gap-1.5">
                                {!isFullyPaid && (
                                  <button
                                    onClick={() => handleOpenSaleSettlement(s)}
                                    className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-0.5 shadow-xs transition-all"
                                    title="تسديد دفعة / سداد الفاتورة"
                                  >
                                    <DollarSign size={11} />
                                    تسديد
                                  </button>
                                )}

                                <button 
                                  onClick={() => setViewingInvoice(s)}
                                  className="p-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-all"
                                  title="عرض وطباعة الفاتورة الموريتانية"
                                >
                                  <Printer size={14} />
                                </button>
                                <button 
                                  onClick={() => setEditingTransaction(s)}
                                  className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
                                  title="تعديل"
                                >
                                  <Pencil size={14} />
                                </button>
                                <button 
                                  onClick={() => deleteTransaction(s.id)}
                                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all"
                                  title="حذف"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredSales.length === 0 && (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                            لا توجد فواتير مطابقة للبحث أو الفلتر المختار.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: EXPENSES */}
        {activeTab === 'expenses' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <div className="lg:col-span-1">
              <ExpenseForm onAdd={addTransaction} defaultPayment={activeEnterprise.defaultPaymentMethod} />
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
                <div className="font-bold text-sm text-slate-800 flex items-center gap-2">
                  <TrendingDown size={18} className="text-rose-600" />
                  <span>سجل المصاريف ({expenses.length})</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="p-3.5">التاريخ</th>
                        <th className="p-3.5">البيان والتفاصيل</th>
                        <th className="p-3.5">الفئة (صوملك، إيجار...)</th>
                        <th className="p-3.5">طريقة الدفع</th>
                        <th className="p-3.5 text-left">المبلغ (MRU)</th>
                        <th className="p-3.5 text-center no-print">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses.map((e) => (
                        <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5 font-mono text-slate-500">{e.date}</td>
                          <td className="p-3.5 font-bold text-slate-800">{e.description}</td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {e.category}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <PaymentMethodBadge method={e.paymentMethod} />
                          </td>
                          <td className="p-3.5 text-left font-mono font-bold text-rose-600 text-sm">
                            {formatMRU(e.amount)}
                          </td>
                          <td className="p-3.5 text-center no-print">
                            <div className="flex items-center justify-center gap-1.5">
                              <button 
                                onClick={() => setEditingTransaction(e)} 
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
                                title="تعديل"
                              >
                                <Pencil size={14} />
                              </button>
                              <button 
                                onClick={() => deleteTransaction(e.id)} 
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all"
                                title="حذف"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {expenses.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                            لم يتم تسجيل أي مصاريف حتى الآن.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 5: SALARIES */}
        {activeTab === 'salaries' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <div className="lg:col-span-1">
              <SalaryForm onAdd={addTransaction} defaultPayment={activeEnterprise.defaultPaymentMethod} />
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between shadow-xs">
                <div className="font-bold text-sm text-slate-800 flex items-center gap-2">
                  <Users size={18} className="text-amber-600" />
                  <span>سجل الرواتب والعمال ({salaries.length})</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="p-3.5">التاريخ / الشهر</th>
                        <th className="p-3.5">اسم الموظف / العامل</th>
                        <th className="p-3.5">الوظيفة</th>
                        <th className="p-3.5">طريقة الصرف</th>
                        <th className="p-3.5 text-left">قيمة الراتب (MRU)</th>
                        <th className="p-3.5 text-center no-print">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {salaries.map((sal) => (
                        <tr key={sal.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5 font-mono text-slate-500">
                            <div>{sal.date}</div>
                            <div className="text-[10px] text-amber-700 font-bold">{sal.month}</div>
                          </td>
                          <td className="p-3.5 font-bold text-slate-800">{sal.employeeName}</td>
                          <td className="p-3.5 text-slate-600">{sal.jobTitle}</td>
                          <td className="p-3.5">
                            <PaymentMethodBadge method={sal.paymentMethod} />
                          </td>
                          <td className="p-3.5 text-left font-mono font-bold text-amber-700 text-sm">
                            {formatMRU(sal.amount)}
                          </td>
                          <td className="p-3.5 text-center no-print">
                            <div className="flex items-center justify-center gap-1.5">
                              <button 
                                onClick={() => setEditingTransaction(sal)} 
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
                                title="تعديل"
                              >
                                <Pencil size={14} />
                              </button>
                              <button 
                                onClick={() => deleteTransaction(sal.id)} 
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all"
                                title="حذف"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {salaries.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                            لا توجد سجلات رواتب.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 6: CREDITS & DEBTS (دفتر الديون) */}
        {activeTab === 'credits' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }}
          >
            <CreditManagement 
              credits={credits} 
              sales={sales}
              profile={activeEnterprise}
              onAddCredit={addTransaction} 
              onUpdateCredit={updateTransaction} 
              onDeleteCredit={deleteTransaction} 
              onEditCredit={(c) => setEditingTransaction(c)}
              onViewInvoice={(s) => setViewingInvoice(s)}
            />
          </motion.div>
        )}

        {/* Tab 7: REPORTS & STATEMENTS */}
        {activeTab === 'reports' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6"
          >
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">الكشوفات المالية وتقارير الأداء</h2>
                <p className="text-xs text-slate-500">كشف حساب شامل ومفصل لجميع العمليات المالية الموريتانية</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Printer size={15} />
                  طباعة الكشف المالي
                </button>
              </div>
            </div>

            {/* Comprehensive Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-800">سجل كافة المعاملات المحاسبية</h3>
                <span className="text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  إجمالي الحركات: {transactions.length}
                </span>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 font-bold">
                    <tr>
                      <th className="p-4">النوع</th>
                      <th className="p-4">التاريخ</th>
                      <th className="p-4">البيان والتفاصيل</th>
                      <th className="p-4">طريقة الدفع</th>
                      <th className="p-4 text-left">المبلغ MRU</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="p-4">
                          {t.type === 'sale' && (
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              مبيعات
                            </span>
                          )}
                          {t.type === 'expense' && (
                            <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-[10px] font-bold">
                              مصروف
                            </span>
                          )}
                          {t.type === 'salary' && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-[10px] font-bold">
                              راتب
                            </span>
                          )}
                          {t.type === 'credit' && (
                            <span className="px-2.5 py-1 rounded-lg bg-purple-100 text-purple-800 text-[10px] font-bold">
                              دين / كريدي
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-mono text-slate-500">{t.date}</td>
                        <td className="p-4 font-bold text-slate-800">{t.description}</td>
                        <td className="p-4">
                          {t.paymentMethod ? (
                            <PaymentMethodBadge method={t.paymentMethod} />
                          ) : (
                            <span className="text-slate-400 font-mono">-</span>
                          )}
                        </td>
                        <td className="p-4 text-left font-mono font-bold text-slate-900">
                          {formatMRU(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 8: SETTINGS & ENTERPRISES */}
        {activeTab === 'settings' && (
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }}
          >
            <SettingsView 
              enterprises={enterprises}
              activeEnterpriseId={activeEnterpriseId}
              onSelectActiveEnterprise={handleSelectActiveEnterprise}
              onSaveEnterprise={handleSaveEnterprise}
              onDeleteEnterprise={handleDeleteEnterprise}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onResetData={handleResetData}
              transactionsCount={transactions.length}
              inventoryCount={inventory.length}
              movementsCount={stockMovements.length}
              users={users}
              onSaveUser={handleSaveUser}
              onDeleteUser={handleDeleteUser}
              onLockApp={handleLockApp}
              isAuthEnabled={isAuthEnabled}
              onToggleAuthEnabled={setIsAuthEnabled}
            />
          </motion.div>
        )}
      </main>

      {/* Currency Converter Modal */}
      <AnimatePresence>
        {showConverter && (
          <CurrencyConverterModal onClose={() => setShowConverter(false)} />
        )}
      </AnimatePresence>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {editingTransaction && (
          <EditModal 
            transaction={editingTransaction} 
            onSave={updateTransaction} 
            onClose={() => setEditingTransaction(null)} 
          />
        )}
      </AnimatePresence>

      {/* Mauritanian Printable Invoice Modal */}
      <AnimatePresence>
        {viewingInvoice && (
          <MauritanianInvoiceModal 
            sale={viewingInvoice} 
            profile={activeEnterprise} 
            onClose={() => setViewingInvoice(null)} 
          />
        )}
      </AnimatePresence>

      {/* Quick Sale Settlement Modal */}
      <AnimatePresence>
        {settlingSale && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print"
            onClick={() => setSettlingSale(null)}
          >
            <motion.div 
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden text-right font-tajawal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-slate-100 bg-emerald-600 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign size={18} />
                  <h3 className="font-bold text-sm">تسديد دفعة / سداد فاتورة المبيعات</h3>
                </div>
                <button onClick={() => setSettlingSale(null)} className="text-white/80 hover:text-white">
                  <span className="text-lg">✕</span>
                </button>
              </div>

              <form onSubmit={handleConfirmSaleSettlement} className="p-5 space-y-3.5">
                <div className="p-3.5 bg-slate-50 rounded-xl text-xs space-y-1.5 border border-slate-200">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">رقم الفاتورة:</span>
                    <strong className="text-purple-700">{settlingSale.invoiceNumber || 'INV'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">البيان:</span>
                    <strong className="text-slate-800">{settlingSale.description}</strong>
                  </div>
                  {settlingSale.customerName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">العميل:</span>
                      <strong className="text-slate-800">{settlingSale.customerName}</strong>
                    </div>
                  )}
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">إجمالي الفاتورة:</span>
                    <span className="font-bold text-slate-800">{formatMRU(settlingSale.amount)} MRU</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500">المسدد سابقاً:</span>
                    <span className="font-bold text-emerald-700">{formatMRU(settlingSale.paidAmount || 0)} MRU</span>
                  </div>
                  <div className="flex justify-between font-mono pt-1.5 border-t border-slate-200">
                    <span className="font-bold text-slate-700">المتبقي كدين بذمة الزبون:</span>
                    <span className="font-bold text-rose-700 text-sm">
                      {formatMRU(Math.max(0, settlingSale.amount - (settlingSale.paidAmount || 0)))} MRU
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المبلغ المراد سداده الآن MRU (يدوي)
                  </label>
                  <input 
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required
                    value={settleAmountInput}
                    onChange={(e) => setSettleAmountInput(toLatinDigits(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-emerald-50 border-2 border-emerald-500 rounded-xl text-sm font-bold font-mono text-emerald-950 focus:bg-white outline-none text-center"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    سيتم تحديث حالة الفاتورة ومزامنة الدفعة تلقائياً في دفتر الديون.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSettlingSale(null)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    تأكيد السداد وتحديث السجلات
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Navigation Tab Component
function NavTab({ 
  active, 
  onClick, 
  icon, 
  label,
  badge
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string; 
  badge?: number | string | null;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 active:scale-95 select-none relative group ${
        active 
          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black shadow-lg shadow-emerald-500/25 ring-1 ring-emerald-300/40' 
          : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent hover:border-slate-700/60'
      }`}
    >
      <span className={`transition-transform duration-200 ${active ? 'scale-110 text-slate-950' : 'text-slate-400 group-hover:text-emerald-400'}`}>
        {icon}
      </span>
      <span>{label}</span>
      {badge !== undefined && badge !== null && Number(badge) > 0 && (
        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
          active 
            ? 'bg-slate-950 text-emerald-300' 
            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
}

// KPI Stat Card Component (Executive Modern & Chic)
function StatCard({ 
  title, 
  subtitle,
  value, 
  type, 
  showOld = true,
  icon,
  badgeText
}: { 
  title: string; 
  subtitle?: string;
  value: number; 
  type: 'sales' | 'expenses' | 'salaries' | 'balance'; 
  showOld?: boolean;
  icon?: React.ReactNode;
  badgeText?: string;
}) {
  if (type === 'balance') {
    const isPositive = value >= 0;
    return (
      <div className={`rounded-2xl p-4 sm:p-5 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 group ${
        isPositive 
          ? 'bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/40 shadow-[0_8px_30px_-4px_rgba(5,150,105,0.3)] hover:shadow-[0_14px_36px_-4px_rgba(5,150,105,0.45)]' 
          : 'bg-gradient-to-br from-rose-950 via-slate-900 to-rose-900 border border-rose-500/40 shadow-[0_8px_30px_-4px_rgba(225,29,72,0.3)] hover:shadow-[0_14px_36px_-4px_rgba(225,29,72,0.45)]'
      }`}>
        {/* Top glowing accent bar */}
        <div className={`absolute top-0 right-0 left-0 h-1 bg-gradient-to-r ${
          isPositive ? 'from-emerald-400 via-teal-300 to-emerald-500' : 'from-rose-400 via-pink-400 to-rose-500'
        }`} />
        
        {/* Subtle ambient radial light */}
        <div className={`absolute -right-8 -top-8 w-28 h-28 rounded-full blur-2xl pointer-events-none ${
          isPositive ? 'bg-emerald-500/20' : 'bg-rose-500/20'
        }`} />

        {/* Card Header */}
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-black tracking-wide ${
              isPositive ? 'text-emerald-300' : 'text-rose-300'
            }`}>
              {title}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              isPositive 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
            }`}>
              {isPositive ? (badgeText || '✓ فائض إيجابي') : 'عجز مالي'}
            </span>
          </div>

          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-110 duration-200 ${
            isPositive 
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 shadow-[0_0_15px_rgba(16,185,129,0.35)]' 
              : 'bg-rose-500/20 text-rose-300 border-rose-400/40 shadow-[0_0_15px_rgba(244,63,94,0.35)]'
          }`}>
            {icon || <Sparkles size={18} />}
          </div>
        </div>

        {/* Amount Value */}
        <div className="relative z-10 flex items-baseline gap-2 mt-1" dir="ltr">
          <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white drop-shadow-xs">
            {formatMRU(value)}
          </span>
          <span className={`text-xs font-mono font-black px-2 py-0.5 rounded-lg border ${
            isPositive 
              ? 'bg-emerald-500/30 text-emerald-200 border-emerald-400/40' 
              : 'bg-rose-500/30 text-rose-200 border-rose-400/40'
          }`}>
            MRU
          </span>
        </div>

        {/* Old Currency Conversion (MRO) */}
        {showOld && (
          <div className="relative z-10 mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400 text-[10px] font-tajawal">بالأوقية القديمة:</span>
            <span className={`px-2 py-0.5 rounded-md font-bold ${
              isPositive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
            }`} dir="ltr">
              ≈ {formatMRO(value)} MRO
            </span>
          </div>
        )}
      </div>
    );
  }

  // Type specific color tokens for Sales, Expenses, Salaries
  const config = {
    sales: {
      bar: 'from-emerald-500 to-teal-400',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200/80 shadow-emerald-500/10',
      accentPill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      numColor: 'text-slate-900 group-hover:text-emerald-700',
      mroBadge: 'bg-emerald-50/70 text-emerald-700 border-emerald-200/50',
      borderHover: 'hover:border-emerald-300 hover:shadow-[0_12px_28px_-5px_rgba(16,185,129,0.14)]',
      subText: subtitle || 'المداخيل الإجمالية'
    },
    expenses: {
      bar: 'from-rose-500 to-pink-500',
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200/80 shadow-rose-500/10',
      accentPill: 'bg-rose-50 text-rose-700 border-rose-200/80',
      numColor: 'text-slate-900 group-hover:text-rose-700',
      mroBadge: 'bg-rose-50/70 text-rose-700 border-rose-200/50',
      borderHover: 'hover:border-rose-300 hover:shadow-[0_12px_28px_-5px_rgba(244,63,94,0.14)]',
      subText: subtitle || 'التكاليف والمشتريات'
    },
    salaries: {
      bar: 'from-amber-500 to-orange-400',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200/80 shadow-amber-500/10',
      accentPill: 'bg-amber-50 text-amber-700 border-amber-200/80',
      numColor: 'text-slate-900 group-hover:text-amber-700',
      mroBadge: 'bg-amber-50/70 text-amber-700 border-amber-200/50',
      borderHover: 'hover:border-amber-300 hover:shadow-[0_12px_28px_-5px_rgba(245,158,11,0.14)]',
      subText: subtitle || 'أجور العمال والموظفين'
    }
  }[type];

  return (
    <div className={`bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 ${config.borderHover} shadow-[0_3px_15px_-2px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group`}>
      {/* Accent top gradient stripe */}
      <div className={`absolute top-0 right-0 left-0 h-1 bg-gradient-to-r ${config.bar}`} />

      {/* Header with Title & Icon */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <span className="text-xs font-bold text-slate-700 block">
            {title}
          </span>
          <span className="text-[10px] font-medium text-slate-400 block mt-0.5">
            {config.subText}
          </span>
        </div>

        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shadow-xs transition-transform group-hover:scale-110 duration-200 ${config.iconBg}`}>
          {icon}
        </div>
      </div>

      {/* Main Value Display */}
      <div className="flex items-baseline gap-2 mt-1" dir="ltr">
        <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight transition-colors duration-200 ${config.numColor}`}>
          {formatMRU(value)}
        </span>
        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${config.accentPill}`}>
          MRU
        </span>
      </div>

      {/* Old Currency Conversion Display */}
      {showOld && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-400 text-[10px] font-tajawal">بالأوقية القديمة:</span>
          <span className={`px-2 py-0.5 rounded-md font-semibold border ${config.mroBadge}`} dir="ltr">
            ≈ {formatMRO(value)} MRO
          </span>
        </div>
      )}
    </div>
  );
}

// Sale Entry Form Component (with payment status & debt linking)
function SaleForm({ 
  onAdd, 
  inventory = [],
  defaultPayment = 'bankily',
  invoicePrefix = 'INV'
}: { 
  onAdd: (s: Sale) => void;
  inventory?: InventoryItem[];
  defaultPayment?: PaymentMethod;
  invoicePrefix?: string;
}) {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(MAURITANIAN_SALES_CATEGORIES[0]);
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(defaultPayment);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedInventoryId, setSelectedInventoryId] = useState<string>('');

  // Payment Status & Debt Sync State
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('paid');
  const [paidAmount, setPaidAmount] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');

  useEffect(() => {
    setPaymentMethod(defaultPayment);
  }, [defaultPayment]);

  const qty = parseLatinNumber(quantity);
  const price = parseLatinNumber(unitPrice);
  const total = qty * price;

  // When payment method changes to credit, default to unpaid
  const handlePaymentMethodChange = (pm: PaymentMethod) => {
    setPaymentMethod(pm);
    if (pm === 'credit') {
      setPaymentStatus('unpaid');
      setPaidAmount('0');
    }
  };

  const handleStatusChange = (status: PaymentStatus) => {
    setPaymentStatus(status);
    if (status === 'paid') {
      setPaidAmount(String(total));
    } else if (status === 'unpaid') {
      setPaidAmount('0');
      if (paymentMethod !== 'credit') {
        setPaymentMethod('credit');
      }
    } else if (status === 'partially_paid') {
      setPaidAmount(String(Math.round(total / 2)));
    }
  };

  // When selecting an item from warehouse inventory
  const handleSelectInventoryItem = (itemId: string) => {
    setSelectedInventoryId(itemId);
    if (!itemId) return;
    const item = inventory.find(i => i.id === itemId);
    if (item) {
      setDescription(item.name);
      setCategory(item.category);
      setUnitPrice(item.sellingPrice.toString());
    }
  };

  const selectedInventoryItem = inventory.find(i => i.id === selectedInventoryId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim() || total <= 0) return;

    let finalPaid = parseLatinNumber(paidAmount);
    if (paymentStatus === 'paid') finalPaid = total;
    if (paymentStatus === 'unpaid') finalPaid = 0;

    const newSale: Sale = {
      id: 's_' + Date.now(),
      type: 'sale',
      description: description.trim(),
      category,
      quantity: qty > 0 ? qty : 1,
      unitPrice: price,
      amount: total,
      date: formatDateLatin(),
      paymentMethod,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      invoiceNumber: `${invoicePrefix}-${Date.now().toString().slice(-5)}`,
      inventoryItemId: selectedInventoryId || undefined,
      paymentStatus: finalPaid >= total ? 'paid' : (finalPaid > 0 ? 'partially_paid' : 'unpaid'),
      paidAmount: finalPaid,
      dueDate: dueDate.trim() || undefined
    };

    onAdd(newSale);
    setDescription('');
    setUnitPrice('');
    setCustomerName('');
    setCustomerPhone('');
    setSelectedInventoryId('');
    setPaymentStatus('paid');
    setPaidAmount('');
    setDueDate('');
  };

  const parsedPaid = paymentStatus === 'paid' ? total : (paymentStatus === 'unpaid' ? 0 : parseLatinNumber(paidAmount));
  const remainingDebt = Math.max(0, total - parsedPaid);

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3.5 text-right font-tajawal">
      <div className="flex items-center justify-between text-slate-800 font-bold text-sm border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-emerald-600" />
          <span>تسجيل عملية بيع وفاتورة</span>
        </div>
      </div>

      {/* Quick Select From Warehouse Inventory */}
      {inventory.length > 0 && (
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
            <Boxes size={13} className="text-emerald-600" />
            <span>اختر صنفاً من المخزن (تعبئة تلقائية):</span>
          </label>
          <select
            value={selectedInventoryId}
            onChange={(e) => handleSelectInventoryItem(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg outline-none font-bold text-slate-800"
          >
            <option value="">-- بيع صنف يدوي أو غير مسجل --</option>
            {inventory.map(item => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.sku}) - متوفر: {item.quantity} {item.unit} ({formatMRU(item.sellingPrice)} MRU)
              </option>
            ))}
          </select>

          {selectedInventoryItem && (
            <div className="mt-1.5 text-[10px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded font-medium flex items-center justify-between">
              <span>المتوفر بالمخزن: {selectedInventoryItem.quantity} {selectedInventoryItem.unit}</span>
              <span>المستودع: {selectedInventoryItem.warehouse}</span>
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">بيان السلعة / الخدمة</label>
        <input 
          type="text" 
          required 
          value={description} 
          onChange={(e) => setDescription(e.target.value)}
          placeholder="اسم السلعة أو المنتجات المباعة"
          className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none font-bold"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">الكمية (إدخال يدوي)</label>
          <input 
            type="text"
            inputMode="numeric"
            dir="ltr"
            required 
            value={quantity} 
            onChange={(e) => setQuantity(toLatinDigits(e.target.value))}
            placeholder="1"
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">سعر المفرد MRU (إدخال يدوي)</label>
          <input 
            type="text"
            inputMode="decimal"
            dir="ltr"
            required 
            value={unitPrice} 
            onChange={(e) => setUnitPrice(toLatinDigits(e.target.value))}
            placeholder="السعر بالأوقية"
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center font-bold text-emerald-700"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">الفئة</label>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
          >
            {MAURITANIAN_SALES_CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع</label>
          <select 
            value={paymentMethod} 
            onChange={(e: any) => handlePaymentMethodChange(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-emerald-50/60 border border-emerald-300 rounded-xl font-bold text-emerald-800 outline-none"
          >
            {PAYMENT_METHODS.map(pm => (
              <option key={pm.id} value={pm.id}>{pm.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Payment Status / Debt Ledger Link Selector */}
      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2">
        <label className="block text-xs font-bold text-slate-800">
          حالة سداد الفاتورة (الربط بدفتر الديون):
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => handleStatusChange('paid')}
            className={`py-2 px-1.5 rounded-xl text-xs font-bold border transition-all text-center ${
              paymentStatus === 'paid'
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            🟢 مسددة
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange('unpaid')}
            className={`py-2 px-1.5 rounded-xl text-xs font-bold border transition-all text-center ${
              paymentStatus === 'unpaid'
                ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            🔴 غير مسددة (دين)
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange('partially_paid')}
            className={`py-2 px-1.5 rounded-xl text-xs font-bold border transition-all text-center ${
              paymentStatus === 'partially_paid'
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            🟡 مسددة جزئياً
          </button>
        </div>

        {paymentStatus !== 'paid' && (
          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  المسدد الآن MRU (يدوي)
                </label>
                <input 
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  disabled={paymentStatus === 'unpaid'}
                  value={paymentStatus === 'unpaid' ? '0' : paidAmount}
                  onChange={(e) => setPaidAmount(toLatinDigits(e.target.value))}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center font-bold text-emerald-800"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  تاريخ استحقاق الدين (اختياري)
                </label>
                <input 
                  type="text"
                  dir="ltr"
                  value={dueDate}
                  onChange={(e) => setDueDate(toLatinDigits(e.target.value))}
                  placeholder="DD/MM/YYYY"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-center"
                />
              </div>
            </div>

            <div className="p-2 bg-rose-50 rounded-lg border border-rose-200 text-[11px] text-rose-800 font-bold flex items-center justify-between">
              <span>المتبقي كدين بذمة الزبون بدفتر الديون:</span>
              <span className="font-mono text-sm">{formatMRU(remainingDebt)} MRU</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            اسم العميل {paymentStatus !== 'paid' ? '(مطلوب للكريدي)' : '(اختياري)'}
          </label>
          <input 
            type="text" 
            required={paymentStatus !== 'paid'}
            value={customerName} 
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="الزبون"
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">هاتف العميل / بنكيلي</label>
          <input 
            type="text" 
            inputMode="tel"
            dir="ltr"
            value={customerPhone} 
            onChange={(e) => setCustomerPhone(toLatinDigits(e.target.value))}
            placeholder="22 00 00 00"
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono outline-none text-center"
          />
        </div>
      </div>

      {/* Calculated Total Bar */}
      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
        <span className="text-xs font-bold text-emerald-900">المجموع الإجمالي:</span>
        <div className="text-left font-mono">
          <div className="font-black text-emerald-700 text-base">{formatMRU(total)} MRU</div>
          <div className="text-[10px] text-emerald-800">≈ {formatMRO(total)} MRO (قديمة)</div>
        </div>
      </div>

      <button 
        type="submit" 
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
      >
        <Plus size={16} />
        حفظ وإصدار الفاتورة
      </button>
    </form>
  );
}

// Expense Entry Form
function ExpenseForm({ 
  onAdd, 
  defaultPayment = 'bankily' 
}: { 
  onAdd: (e: Expense) => void;
  defaultPayment?: PaymentMethod;
}) {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(MAURITANIAN_EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(defaultPayment);

  useEffect(() => {
    setPaymentMethod(defaultPayment);
  }, [defaultPayment]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = parseLatinNumber(amount);
    if (!description.trim() || val <= 0) return;

    const newExpense: Expense = {
      id: 'e_' + Date.now(),
      type: 'expense',
      description: description.trim(),
      category,
      amount: val,
      date: formatDateLatin(),
      paymentMethod
    };

    onAdd(newExpense);
    setDescription('');
    setAmount('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3.5 text-right font-tajawal">
      <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b border-slate-100 pb-2.5">
        <TrendingDown size={18} className="text-rose-600" />
        <span>تسجيل مصروف جديد</span>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">بيان المصروف</label>
        <input 
          type="text" 
          required 
          value={description} 
          onChange={(e) => setDescription(e.target.value)}
          placeholder="مثال: فاتورة صوملك، إيجار المحل، بنزين..."
          className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500 outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">الفئة</label>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
          >
            {MAURITANIAN_EXPENSE_CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع</label>
          <select 
            value={paymentMethod} 
            onChange={(e: any) => setPaymentMethod(e.target.value)}
            className="w-full px-2.5 py-2 text-xs bg-rose-50/50 border border-rose-200 rounded-xl font-bold text-rose-800 outline-none"
          >
            {PAYMENT_METHODS.map(pm => (
              <option key={pm.id} value={pm.id}>{pm.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ MRU (إدخال يدوي)</label>
        <input 
          type="text"
          inputMode="decimal"
          dir="ltr"
          required 
          value={amount} 
          onChange={(e) => setAmount(toLatinDigits(e.target.value))}
          placeholder="0"
          className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center font-bold text-rose-700 outline-none focus:bg-white"
        />
      </div>

      <button 
        type="submit" 
        className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
      >
        <Plus size={16} />
        حفظ المصروف
      </button>
    </form>
  );
}

// Salary Entry Form
function SalaryForm({ 
  onAdd, 
  defaultPayment = 'bankily' 
}: { 
  onAdd: (s: SalaryPayment) => void;
  defaultPayment?: PaymentMethod;
}) {
  const [employeeName, setEmployeeName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [month, setMonth] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(defaultPayment);

  useEffect(() => {
    setPaymentMethod(defaultPayment);
  }, [defaultPayment]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = parseLatinNumber(amount);
    if (!employeeName.trim() || val <= 0) return;

    const newSalary: SalaryPayment = {
      id: 'sal_' + Date.now(),
      type: 'salary',
      description: `راتب: ${employeeName.trim()}`,
      employeeName: employeeName.trim(),
      jobTitle: jobTitle.trim() || 'موظف',
      month: month.trim() || 'الشهر الحالي',
      amount: val,
      date: formatDateLatin(),
      paymentMethod
    };

    onAdd(newSalary);
    setEmployeeName('');
    setJobTitle('');
    setAmount('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3.5 text-right font-tajawal">
      <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b border-slate-100 pb-2.5">
        <Users size={18} className="text-amber-600" />
        <span>صرف راتب موظف</span>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">اسم الموظف / العامل</label>
        <input 
          type="text" 
          required 
          value={employeeName} 
          onChange={(e) => setEmployeeName(e.target.value)}
          placeholder="المختار ولد اعلي"
          className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white outline-none font-bold"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">المسمى الوظيفي</label>
          <input 
            type="text" 
            value={jobTitle} 
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="مدير المبيعات"
            className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">الشهر / الفترة</label>
          <input 
            type="text" 
            value={month} 
            onChange={(e) => setMonth(e.target.value)}
            placeholder="مايو 2024"
            className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">قيمة الراتب MRU (يدوي)</label>
          <input 
            type="text"
            inputMode="decimal"
            dir="ltr"
            required 
            value={amount} 
            onChange={(e) => setAmount(toLatinDigits(e.target.value))}
            placeholder="0"
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-mono text-center font-bold text-amber-700 outline-none focus:bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الصرف</label>
          <select 
            value={paymentMethod} 
            onChange={(e: any) => setPaymentMethod(e.target.value)}
            className="w-full px-2 py-2 text-xs bg-amber-50/60 border border-amber-300 rounded-xl font-bold text-amber-900 outline-none"
          >
            {PAYMENT_METHODS.map(pm => (
              <option key={pm.id} value={pm.id}>{pm.label}</option>
            ))}
          </select>
        </div>
      </div>

      <button 
        type="submit" 
        className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
      >
        <Plus size={16} />
        تسجيل صرف الراتب
      </button>
    </form>
  );
}

export default App;
