import React, { useState, useMemo } from 'react';
import { 
  Boxes, 
  Plus, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  AlertTriangle, 
  CheckCircle2, 
  Printer, 
  Pencil, 
  Trash2, 
  Eye, 
  RefreshCw, 
  PackageCheck, 
  PackageMinus, 
  PackagePlus, 
  PackageX, 
  Tag, 
  Warehouse, 
  DollarSign, 
  TrendingUp, 
  BarChart3, 
  FileSpreadsheet, 
  QrCode, 
  Sparkles,
  ArrowUpDown,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Layers,
  Building,
  Check,
  X,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { InventoryItem, StockMovement, StockMovementType, StoreProfile } from '../types';
import { formatMRU, formatMRO, toLatinDigits, parseLatinNumber, formatDateLatin } from '../utils/currency';

export const INVENTORY_CATEGORIES = [
  'أقمشة ودراعات وملابس تقليدية',
  'أرز، سكر، زيوت ومواد غذائية',
  'معلبات ومشروبات ومواد تموينية',
  'قطع غيار شاحنات وسيارات ومعدات',
  'هواتف، شواحن وإلكترونيات',
  'مواد بناء، إسمنت وحديد تسليح',
  'أدوات كهربائية وإنارة',
  'عطور وبخور ولوازم التجميل',
  'شاي أخضر ولوازم الأتاي الموريتاني',
  'أدوية ومستلزمات صيدلية',
  'أخرى'
];

export const INVENTORY_UNITS = [
  'قطعة (Pièce)',
  'دراعة / ثوب',
  'خنشة / كيس (50 كغ)',
  'خنشة / كيس (25 كغ)',
  'كرتون (Carton)',
  'طن (Tonne)',
  'متر (Mètre)',
  'كيلوغرام (Kg)',
  'لتر / بيدون (Litre)',
  'طرد / رزمة (Lot)',
  'برميل (Fût)',
  'علبة / باكت'
];

export const MAURITANIAN_WAREHOUSES = [
  'المخزن الرئيسي - تفرغ زينة',
  'مستودع الميناء المستقل (PANPA)',
  'محل سوق العاصمة (كابيتال)',
  'مستودع كرفور مدريد',
  'محل لكصر',
  'مستودع عرفات',
  'فرع ومستودع نواذيبو',
  'فرع ومستودع روصو',
  'فرع ومستودع كيفة'
];

interface InventoryManagementProps {
  inventory: InventoryItem[];
  stockMovements: StockMovement[];
  profile: StoreProfile;
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onAddMovement: (movement: StockMovement) => void;
}

export function InventoryManagement({
  inventory,
  stockMovements,
  profile,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onAddMovement
}: InventoryManagementProps) {
  const [activeTab, setActiveTab] = useState<'items' | 'movements' | 'audit'>('items');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  
  // Filters and Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedWarehouse, setSelectedWarehouse] = useState('all');
  const [stockStatusFilter, setStockStatusFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'quantity' | 'value' | 'cost'>('quantity');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modals
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedItemForMovement, setSelectedItemForMovement] = useState<InventoryItem | null>(null);
  const [viewingHistoryItem, setViewingHistoryItem] = useState<InventoryItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states for item
  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    sku: '',
    name: '',
    category: INVENTORY_CATEGORIES[0],
    unit: INVENTORY_UNITS[0],
    costPrice: 0,
    sellingPrice: 0,
    quantity: 0,
    minStockAlert: 5,
    warehouse: MAURITANIAN_WAREHOUSES[0],
    supplierName: '',
    notes: ''
  });

  // Form states for movement
  const [movementForm, setMovementForm] = useState<{
    itemId: string;
    type: StockMovementType;
    quantity: number;
    unitPrice: number;
    reason: string;
    referenceInvoice: string;
    notes: string;
  }>({
    itemId: '',
    type: 'in',
    quantity: 1,
    unitPrice: 0,
    reason: 'توريد وشراء بضاعة جديدة',
    referenceInvoice: '',
    notes: ''
  });

  // Calculate KPIs
  const stats = useMemo(() => {
    let totalItems = inventory.length;
    let totalUnits = 0;
    let totalCostValue = 0;
    let totalRetailValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    inventory.forEach(item => {
      totalUnits += item.quantity;
      totalCostValue += item.quantity * item.costPrice;
      totalRetailValue += item.quantity * item.sellingPrice;

      if (item.quantity <= 0) {
        outOfStockCount++;
      } else if (item.quantity <= item.minStockAlert) {
        lowStockCount++;
      }
    });

    const potentialProfit = totalRetailValue - totalCostValue;

    return {
      totalItems,
      totalUnits,
      totalCostValue,
      totalRetailValue,
      potentialProfit,
      lowStockCount,
      outOfStockCount
    };
  }, [inventory]);

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    return inventory.filter(item => {
      // Search
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.supplierName && item.supplierName.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

      // Warehouse
      const matchesWarehouse = selectedWarehouse === 'all' || item.warehouse === selectedWarehouse;

      // Status
      let matchesStatus = true;
      if (stockStatusFilter === 'in_stock') {
        matchesStatus = item.quantity > item.minStockAlert;
      } else if (stockStatusFilter === 'low_stock') {
        matchesStatus = item.quantity > 0 && item.quantity <= item.minStockAlert;
      } else if (stockStatusFilter === 'out_of_stock') {
        matchesStatus = item.quantity <= 0;
      }

      return matchesSearch && matchesCategory && matchesWarehouse && matchesStatus;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name, 'ar');
      } else if (sortBy === 'quantity') {
        comparison = a.quantity - b.quantity;
      } else if (sortBy === 'cost') {
        comparison = a.costPrice - b.costPrice;
      } else if (sortBy === 'value') {
        comparison = (a.quantity * a.costPrice) - (b.quantity * b.costPrice);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [inventory, searchQuery, selectedCategory, selectedWarehouse, stockStatusFilter, sortBy, sortOrder]);

  // Open item modal for creation
  const handleOpenAddModal = () => {
    const randomSku = 'PRD-' + Math.floor(1000 + Math.random() * 9000);
    setEditingItem(null);
    setFormData({
      sku: randomSku,
      name: '',
      category: INVENTORY_CATEGORIES[0],
      unit: INVENTORY_UNITS[0],
      costPrice: 0,
      sellingPrice: 0,
      quantity: 0,
      minStockAlert: 5,
      warehouse: MAURITANIAN_WAREHOUSES[0],
      supplierName: '',
      notes: ''
    });
    setIsItemModalOpen(true);
  };

  // Open item modal for edit
  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsItemModalOpen(true);
  };

  // Save Item (Add or Update)
  const handleSaveItemForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('يرجى كتابة اسم المنتج أو المادة');
      return;
    }

    const itemData: InventoryItem = {
      id: editingItem ? editingItem.id : 'inv_' + Date.now(),
      sku: formData.sku?.trim() || ('PRD-' + Math.floor(1000 + Math.random() * 9000)),
      name: formData.name.trim(),
      category: formData.category || INVENTORY_CATEGORIES[0],
      unit: formData.unit || INVENTORY_UNITS[0],
      costPrice: parseLatinNumber(String(formData.costPrice || 0)),
      sellingPrice: parseLatinNumber(String(formData.sellingPrice || 0)),
      quantity: parseLatinNumber(String(formData.quantity || 0)),
      minStockAlert: parseLatinNumber(String(formData.minStockAlert || 5)),
      warehouse: formData.warehouse || MAURITANIAN_WAREHOUSES[0],
      supplierName: formData.supplierName?.trim() || '',
      notes: formData.notes?.trim() || '',
      updatedAt: formatDateLatin(),
      createdAt: editingItem?.createdAt || formatDateLatin()
    };

    if (editingItem) {
      onUpdateItem(itemData);
    } else {
      onAddItem(itemData);
      // Also log initial stock movement if quantity > 0
      if (itemData.quantity > 0) {
        onAddMovement({
          id: 'mov_' + Date.now(),
          itemId: itemData.id,
          itemName: itemData.name,
          type: 'in',
          quantity: itemData.quantity,
          unitPrice: itemData.costPrice,
          totalValue: itemData.quantity * itemData.costPrice,
          date: formatDateLatin(),
          reason: 'رصيد مخزني افتتاحي'
        });
      }
    }

    setIsItemModalOpen(false);
  };

  // Open Movement Modal
  const handleOpenMovementModal = (item?: InventoryItem) => {
    const targetItem = item || inventory[0];
    if (!targetItem) {
      alert('يرجى إضافة مواد إلى المخزن أولاً');
      return;
    }
    setSelectedItemForMovement(targetItem);
    setMovementForm({
      itemId: targetItem.id,
      type: 'in',
      quantity: 1,
      unitPrice: targetItem.costPrice,
      reason: 'توريد وشراء بضاعة جديدة',
      referenceInvoice: '',
      notes: ''
    });
    setIsMovementModalOpen(true);
  };

  // Save Movement
  const handleSaveMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const item = inventory.find(i => i.id === movementForm.itemId);
    if (!item) return;

    const qty = parseLatinNumber(String(movementForm.quantity));
    if (qty <= 0) {
      alert('يرجى إدخال كمية صحيحة أكبر من الصفر');
      return;
    }

    // Check availability on stock deduction
    if ((movementForm.type === 'out' || movementForm.type === 'damage') && item.quantity < qty) {
      const confirmProceed = window.confirm(`تنبيه: الكمية المتوفرة في المخزن (${item.quantity} ${item.unit}) أقل من الكمية المطلوبة (${qty}). هل تريد الاستمرار وسيصبح المخزون بالسالب؟`);
      if (!confirmProceed) return;
    }

    // Calculate new stock quantity
    let newQty = item.quantity;
    if (movementForm.type === 'in') {
      newQty += qty;
    } else if (movementForm.type === 'out' || movementForm.type === 'damage') {
      newQty -= qty;
    } else if (movementForm.type === 'adjustment') {
      newQty = qty; // In adjustment, entered quantity is the new audited count
    }

    // Update item
    const updatedItem: InventoryItem = {
      ...item,
      quantity: newQty,
      updatedAt: formatDateLatin()
    };
    onUpdateItem(updatedItem);

    // Record movement
    const movement: StockMovement = {
      id: 'mov_' + Date.now(),
      itemId: item.id,
      itemName: item.name,
      type: movementForm.type,
      quantity: qty,
      unitPrice: parseLatinNumber(String(movementForm.unitPrice)) || (movementForm.type === 'in' ? item.costPrice : item.sellingPrice),
      totalValue: qty * (parseLatinNumber(String(movementForm.unitPrice)) || item.costPrice),
      date: formatDateLatin(),
      referenceInvoice: movementForm.referenceInvoice.trim() || undefined,
      reason: movementForm.reason.trim() || undefined,
      notes: movementForm.notes.trim() || undefined
    };
    onAddMovement(movement);

    setIsMovementModalOpen(false);
  };

  // Quick Inline Quantity Adjustment
  const handleQuickAdjust = (item: InventoryItem, delta: number) => {
    const newQty = Math.max(0, item.quantity + delta);
    const updatedItem: InventoryItem = {
      ...item,
      quantity: newQty,
      updatedAt: formatDateLatin()
    };
    onUpdateItem(updatedItem);

    // Record quick movement
    onAddMovement({
      id: 'mov_' + Date.now(),
      itemId: item.id,
      itemName: item.name,
      type: delta > 0 ? 'in' : 'out',
      quantity: Math.abs(delta),
      unitPrice: item.costPrice,
      totalValue: Math.abs(delta) * item.costPrice,
      date: formatDateLatin(),
      reason: delta > 0 ? 'تعديل سريع (+) إضافة للمخزون' : 'تعديل سريع (-) صرف من المخزون'
    });
  };

  return (
    <div className="space-y-6 font-tajawal text-right">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-l from-slate-900 via-slate-800 to-emerald-950 p-6 md:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden no-print">
        <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Boxes size={14} />
              نظام إدارة المخازن والمستودعات الموريتانية
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">إدارة المخزون والبضائع</h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-xl leading-relaxed">
              تتبع كميات البضائع، حركات التوريد والصرف، أسعار التكلفة والبيع بالأوقية (MRU/MRO)، وتنبيهات النواقص مع دعم تعدد المستودعات.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
            >
              <Plus size={16} />
              إضافة مادة / صنف جديد
            </button>

            <button
              onClick={() => handleOpenMovementModal()}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-white/20 transition-all active:scale-95"
            >
              <PackagePlus size={16} className="text-emerald-400" />
              تسجيل حركة مخزنية
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-white/10 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setActiveTab('items')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'items' 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Boxes size={16} />
            قائمة المواد والأصناف ({inventory.length})
          </button>

          <button
            onClick={() => setActiveTab('movements')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'movements' 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <History size={16} />
            سجل الحركات والتوريدات ({stockMovements.length})
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 ${
              activeTab === 'audit' 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40' 
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Printer size={16} />
            تقرير الجرد والطباعة
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {/* Card 1: Total Cost Value */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">قيمة المخزون (سعر التكلفة)</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign size={18} />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
              {formatMRU(stats.totalCostValue)} <span className="text-xs font-bold text-slate-500">MRU</span>
            </div>
            {profile.currencyDisplay === 'both' && (
              <div className="text-[11px] font-mono text-emerald-700 font-bold mt-1">
                ≈ {formatMRO(stats.totalCostValue)} MRO (قديمة)
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Total Retail Value & Margin */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">القيمة بسعر البيع</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black font-mono text-teal-700">
              {formatMRU(stats.totalRetailValue)} <span className="text-xs font-bold text-slate-500">MRU</span>
            </div>
            <div className="text-[11px] text-teal-800 font-bold mt-1">
              ربح متوقع: +{formatMRU(stats.potentialProfit)} MRU
            </div>
          </div>
        </div>

        {/* Card 3: Total Quantities */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">إجمالي المواد والوحدات</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Boxes size={18} />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
              {stats.totalItems} <span className="text-xs font-bold text-slate-500">صنف</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-1">
              مجموع الوحدات: {formatMRU(stats.totalUnits)} وحدة
            </div>
          </div>
        </div>

        {/* Card 4: Low Stock Alerts */}
        <div className={`rounded-3xl p-5 border shadow-xs relative overflow-hidden flex flex-col justify-between ${
          stats.lowStockCount > 0 || stats.outOfStockCount > 0 
            ? 'bg-rose-50/70 border-rose-200' 
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">تنبيهات النواقص</span>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              stats.lowStockCount > 0 || stats.outOfStockCount > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}>
              <AlertTriangle size={18} />
            </div>
          </div>
          <div>
            <div className={`text-xl sm:text-2xl font-black font-mono ${
              stats.lowStockCount > 0 || stats.outOfStockCount > 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}>
              {stats.lowStockCount + stats.outOfStockCount} <span className="text-xs font-bold text-slate-500">تنبيه</span>
            </div>
            <div className="text-[11px] text-slate-600 font-bold mt-1 flex items-center gap-2">
              <span className="text-rose-600">نافذ: {stats.outOfStockCount}</span>
              <span>•</span>
              <span className="text-amber-600">منخفض: {stats.lowStockCount}</span>
            </div>
          </div>
        </div>
      </section>

      {/* TAB 1: INVENTORY ITEMS */}
      {activeTab === 'items' && (
        <div className="space-y-5">
          {/* Controls, Filters and Search Bar */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4 no-print">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن مادة، اسم المنتج، الرمز (SKU)، أو المورد..."
                  className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-xs font-bold text-slate-800"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-2">
                <div className="bg-slate-100 p-1 rounded-xl flex items-center">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    <Layers size={13} />
                    جدول
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    <Boxes size={13} />
                    بطاقات
                  </button>
                </div>
              </div>
            </div>

            {/* Sub Filters */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 text-xs">
              {/* Category Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-bold text-[11px]">الفئة:</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="all">كافة الفئات</option>
                  {INVENTORY_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Warehouse Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-bold text-[11px]">المخزن:</span>
                <select
                  value={selectedWarehouse}
                  onChange={(e) => setSelectedWarehouse(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="all">كافة المخازن</option>
                  {MAURITANIAN_WAREHOUSES.map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-bold text-[11px]">الحالة:</span>
                <div className="flex items-center gap-1">
                  {[
                    { id: 'all', label: 'الكل' },
                    { id: 'in_stock', label: 'متوفر' },
                    { id: 'low_stock', label: 'منخفض ⚠️' },
                    { id: 'out_of_stock', label: 'نافذ 🚫' }
                  ].map(status => (
                    <button
                      key={status.id}
                      onClick={() => setStockStatusFilter(status.id as any)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        stockStatusFilter === status.id 
                          ? 'bg-slate-900 text-white' 
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort By */}
              <div className="mr-auto flex items-center gap-1.5">
                <span className="text-slate-400 font-bold text-[11px]">الترتيب:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none"
                >
                  <option value="quantity">حسب الكمية</option>
                  <option value="value">حسب القيمة الإجمالية</option>
                  <option value="cost">حسب سعر التكلفة</option>
                  <option value="name">حسب الاسم أبجدياً</option>
                </select>

                <button
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600"
                  title="عكس الترتيب"
                >
                  <ArrowUpDown size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* TABLE VIEW */}
          {viewMode === 'table' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <tr>
                      <th className="p-3.5">الرمز / SKU</th>
                      <th className="p-3.5">اسم المادة / الصنف</th>
                      <th className="p-3.5">الفئة والمخزن</th>
                      <th className="p-3.5 text-center">الكمية المتوفرة</th>
                      <th className="p-3.5 text-left">سعر الشراء (MRU)</th>
                      <th className="p-3.5 text-left">سعر البيع (MRU)</th>
                      <th className="p-3.5 text-left">القيمة الإجمالية</th>
                      <th className="p-3.5 text-center">حالة المخزون</th>
                      <th className="p-3.5 text-center no-print">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => {
                      const totalValue = item.quantity * item.costPrice;
                      const isOutOfStock = item.quantity <= 0;
                      const isLowStock = item.quantity > 0 && item.quantity <= item.minStockAlert;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* SKU */}
                          <td className="p-3.5 font-mono">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold text-[11px]">
                              {item.sku}
                            </span>
                          </td>

                          {/* Name */}
                          <td className="p-3.5">
                            <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                            {item.supplierName && (
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                المورد: {item.supplierName}
                              </div>
                            )}
                          </td>

                          {/* Category & Warehouse */}
                          <td className="p-3.5">
                            <div className="font-medium text-slate-700 text-[11px]">{item.category}</div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Warehouse size={10} />
                              {item.warehouse}
                            </div>
                          </td>

                          {/* Quantity with quick +/- */}
                          <td className="p-3.5 text-center">
                            <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-xl border border-slate-200">
                              <button
                                onClick={() => handleQuickAdjust(item, -1)}
                                className="w-5 h-5 rounded-md bg-white hover:bg-rose-50 text-rose-600 font-bold flex items-center justify-center border border-slate-200 text-xs transition-colors"
                                title="إنقاص وحدة واحدة"
                              >
                                -
                              </button>
                              <span className="font-mono font-black text-sm px-1 text-slate-900">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => handleQuickAdjust(item, 1)}
                                className="w-5 h-5 rounded-md bg-white hover:bg-emerald-50 text-emerald-600 font-bold flex items-center justify-center border border-slate-200 text-xs transition-colors"
                                title="إضافة وحدة واحدة"
                              >
                                +
                              </button>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5 font-medium">{item.unit}</div>
                          </td>

                          {/* Cost Price */}
                          <td className="p-3.5 text-left font-mono font-bold text-slate-700">
                            {formatMRU(item.costPrice)}
                          </td>

                          {/* Selling Price */}
                          <td className="p-3.5 text-left font-mono font-bold text-emerald-700">
                            {formatMRU(item.sellingPrice)}
                          </td>

                          {/* Total Value */}
                          <td className="p-3.5 text-left font-mono font-black text-slate-900 text-sm">
                            {formatMRU(totalValue)}
                          </td>

                          {/* Stock Status Badge */}
                          <td className="p-3.5 text-center">
                            {isOutOfStock ? (
                              <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px] inline-flex items-center gap-1">
                                <AlertTriangle size={11} /> نافذ
                              </span>
                            ) : isLowStock ? (
                              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] inline-flex items-center gap-1">
                                <AlertTriangle size={11} /> منخفض ({item.quantity})
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] inline-flex items-center gap-1">
                                <CheckCircle2 size={11} /> متوفر
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 text-center no-print">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Add Movement */}
                              <button
                                onClick={() => handleOpenMovementModal(item)}
                                className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-all"
                                title="تسجيل حركة مخزنية (توريد / صرف)"
                              >
                                <PackagePlus size={14} />
                              </button>

                              {/* Movement History */}
                              <button
                                onClick={() => setViewingHistoryItem(item)}
                                className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-all"
                                title="عرض سجل الحركات لهذا الصنف"
                              >
                                <History size={14} />
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all"
                                title="تعديل بيانات المادة"
                              >
                                <Pencil size={14} />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => setDeleteConfirmId(item.id)}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all"
                                title="حذف من المخزن"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan={9} className="p-12 text-center text-slate-400 italic">
                          لا توجد مواد مطابقة لخيارات البحث في المخزن.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GRID / CARD VIEW */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map(item => {
                const totalValue = item.quantity * item.costPrice;
                const isOutOfStock = item.quantity <= 0;
                const isLowStock = item.quantity > 0 && item.quantity <= item.minStockAlert;

                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -2 }}
                    className={`bg-white rounded-3xl border p-5 shadow-xs flex flex-col justify-between relative overflow-hidden ${
                      isOutOfStock ? 'border-rose-200 bg-rose-50/20' : 
                      isLowStock ? 'border-amber-200 bg-amber-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Top SKU & Status */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg text-xs font-bold">
                          {item.sku}
                        </span>

                        {isOutOfStock ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px] flex items-center gap-1">
                            <AlertTriangle size={11} /> نافذ
                          </span>
                        ) : isLowStock ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                            <AlertTriangle size={11} /> مخزون منخفض
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                            <CheckCircle2 size={11} /> متوفر
                          </span>
                        )}
                      </div>

                      {/* Product Name */}
                      <h3 className="font-black text-slate-900 text-base mb-1">{item.name}</h3>
                      <p className="text-xs text-slate-500 font-medium mb-3">{item.category}</p>

                      {/* Details Box */}
                      <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2 border border-slate-100 text-xs mb-4">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500">الكمية المتوفرة:</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleQuickAdjust(item, -1)}
                              className="w-5 h-5 rounded bg-white hover:bg-rose-50 text-rose-600 font-bold flex items-center justify-center border text-xs"
                            >
                              -
                            </button>
                            <span className="font-mono font-black text-slate-900">{item.quantity} {item.unit}</span>
                            <button
                              onClick={() => handleQuickAdjust(item, 1)}
                              className="w-5 h-5 rounded bg-white hover:bg-emerald-50 text-emerald-600 font-bold flex items-center justify-center border text-xs"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-500">سعر الشراء:</span>
                          <span className="font-mono font-bold text-slate-700">{formatMRU(item.costPrice)} MRU</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-500">سعر البيع:</span>
                          <span className="font-mono font-bold text-emerald-700">{formatMRU(item.sellingPrice)} MRU</span>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-200/80">
                          <span className="text-slate-700 font-bold">إجمالي القيمة:</span>
                          <span className="font-mono font-black text-slate-900">{formatMRU(totalValue)} MRU</span>
                        </div>
                      </div>

                      {/* Warehouse tag */}
                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mb-4">
                        <Warehouse size={12} className="text-slate-400" />
                        <span>{item.warehouse}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleOpenMovementModal(item)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                      >
                        <PackagePlus size={14} />
                        حركة مخزن
                      </button>

                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                        title="تعديل"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        onClick={() => setDeleteConfirmId(item.id)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl"
                        title="حذف"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MOVEMENTS LOG */}
      {activeTab === 'movements' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-black text-slate-900">سجل حركات وتوريدات المخازن</h2>
              <p className="text-xs text-slate-500">توثيق عمليات التوريد، الصرف، المبيعات، الهالك، والتسويات الجردية</p>
            </div>

            <button
              onClick={() => handleOpenMovementModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all"
            >
              <PackagePlus size={15} />
              تسجيل حركة جديدة
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  <tr>
                    <th className="p-3.5">التاريخ</th>
                    <th className="p-3.5">نوع الحركة</th>
                    <th className="p-3.5">اسم المادة / الصنف</th>
                    <th className="p-3.5 text-center">الكمية</th>
                    <th className="p-3.5 text-left">سعر الوحدة</th>
                    <th className="p-3.5 text-left">إجمالي القيمة</th>
                    <th className="p-3.5">السبب / البيان</th>
                    <th className="p-3.5">المرجع / الفاتورة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockMovements.map((mov) => {
                    const isPositive = mov.type === 'in';
                    const isNegative = mov.type === 'out' || mov.type === 'damage';

                    return (
                      <tr key={mov.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5 font-mono text-slate-500">{mov.date}</td>

                        {/* Movement Type */}
                        <td className="p-3.5">
                          <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1 ${
                            mov.type === 'in' ? 'bg-emerald-100 text-emerald-800' :
                            mov.type === 'out' ? 'bg-blue-100 text-blue-800' :
                            mov.type === 'damage' ? 'bg-rose-100 text-rose-800' :
                            mov.type === 'adjustment' ? 'bg-purple-100 text-purple-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {mov.type === 'in' && <PackagePlus size={12} />}
                            {mov.type === 'out' && <PackageMinus size={12} />}
                            {mov.type === 'damage' && <PackageX size={12} />}
                            {mov.type === 'adjustment' && <RefreshCw size={12} />}

                            {mov.type === 'in' ? 'توريد / شراء' :
                             mov.type === 'out' ? 'صرف / بيع' :
                             mov.type === 'damage' ? 'تالف / هالك' :
                             mov.type === 'adjustment' ? 'جرد وتسوية' : 'تحويل'}
                          </span>
                        </td>

                        {/* Item Name */}
                        <td className="p-3.5 font-bold text-slate-900">{mov.itemName}</td>

                        {/* Quantity */}
                        <td className="p-3.5 text-center font-mono font-bold text-sm">
                          <span className={isPositive ? 'text-emerald-600' : isNegative ? 'text-rose-600' : 'text-slate-800'}>
                            {isPositive ? `+${mov.quantity}` : isNegative ? `-${mov.quantity}` : mov.quantity}
                          </span>
                        </td>

                        {/* Unit Price */}
                        <td className="p-3.5 text-left font-mono font-bold text-slate-600">
                          {formatMRU(mov.unitPrice || 0)} MRU
                        </td>

                        {/* Total Value */}
                        <td className="p-3.5 text-left font-mono font-black text-slate-900">
                          {formatMRU(mov.totalValue || (mov.quantity * (mov.unitPrice || 0)))} MRU
                        </td>

                        {/* Reason */}
                        <td className="p-3.5 text-slate-700">{mov.reason || '-'}</td>

                        {/* Reference */}
                        <td className="p-3.5 font-mono text-slate-500">
                          {mov.referenceInvoice ? (
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-700">
                              {mov.referenceInvoice}
                            </span>
                          ) : '-'}
                        </td>
                      </tr>
                    );
                  })}

                  {stockMovements.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-slate-400 italic">
                        لا توجد حركات مخزنية مسجلة حتى الآن.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT & PRINTABLE SHEET */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
            <div>
              <h2 className="text-base font-black text-slate-900">محضر جرد المخازن الرسمي</h2>
              <p className="text-xs text-slate-500">تقرير جرد فعلي جاهز للطباعة والاعتماد مع بيانات المؤسسة</p>
            </div>

            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <Printer size={16} />
              طباعة محضر الجرد
            </button>
          </div>

          {/* Printable Document Paper Container */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm print:p-0 print:border-none print:shadow-none space-y-6">
            {/* Report Header */}
            <div className="border-b-2 border-slate-900 pb-5">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-3xl overflow-hidden shrink-0 shadow-xs">
                    {profile.logoUrl ? (
                      <img src={profile.logoUrl} alt={profile.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{profile.logoEmoji || '🏢'}</span>
                    )}
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-slate-900">{profile.name}</h1>
                    <p className="text-xs text-slate-600 font-bold mt-0.5">{profile.activity || 'إدارة المخازن والمستودعات العامة'}</p>
                    <div className="text-xs text-slate-500 mt-1 font-mono">
                      {profile.city} • هاتف: {profile.phone} {profile.bankilyPhone && `• بنكيلي: ${profile.bankilyPhone}`}
                    </div>
                  </div>
                </div>

                <div className="text-left">
                  <span className="bg-slate-900 text-white px-3 py-1 rounded text-xs font-bold inline-block mb-1">
                    محضر جرد المخزون
                  </span>
                  <div className="text-xs font-mono text-slate-600">
                    تاريخ الجرد: {formatDateLatin()}
                  </div>
                  {(profile.nif || profile.rc) && (
                    <div className="text-[10px] font-mono text-slate-400 mt-1">
                      {profile.nif && `NIF: ${profile.nif} `}
                      {profile.rc && `RC: ${profile.rc}`}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 block">إجمالي أصناف المواد:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">{stats.totalItems} صنف</span>
              </div>
              <div>
                <span className="text-slate-500 block">قيمة المخزون (سعر التكلفة):</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">{formatMRU(stats.totalCostValue)} MRU</span>
              </div>
              <div>
                <span className="text-slate-500 block">القيمة التقديرية (سعر البيع):</span>
                <span className="font-mono font-bold text-teal-800 text-sm">{formatMRU(stats.totalRetailValue)} MRU</span>
              </div>
            </div>

            {/* Audit Table */}
            <table className="w-full text-right text-xs border border-slate-200">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-800 font-bold">
                <tr>
                  <th className="p-2.5 border-l border-slate-200">#</th>
                  <th className="p-2.5 border-l border-slate-200">الرمز (SKU)</th>
                  <th className="p-2.5 border-l border-slate-200">اسم المادة / الصنف</th>
                  <th className="p-2.5 border-l border-slate-200">الوحدة</th>
                  <th className="p-2.5 border-l border-slate-200">المخزن</th>
                  <th className="p-2.5 border-l border-slate-200 text-center">الرصيد الدفتري</th>
                  <th className="p-2.5 border-l border-slate-200 text-center">الجرد الفعلي</th>
                  <th className="p-2.5 border-l border-slate-200 text-left">سعر الشراء</th>
                  <th className="p-2.5 text-left">القيمة الإجمالية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {inventory.map((item, index) => (
                  <tr key={item.id}>
                    <td className="p-2.5 border-l border-slate-200 font-mono text-slate-500">{index + 1}</td>
                    <td className="p-2.5 border-l border-slate-200 font-mono font-bold">{item.sku}</td>
                    <td className="p-2.5 border-l border-slate-200 font-bold text-slate-900">{item.name}</td>
                    <td className="p-2.5 border-l border-slate-200">{item.unit}</td>
                    <td className="p-2.5 border-l border-slate-200">{item.warehouse}</td>
                    <td className="p-2.5 border-l border-slate-200 text-center font-mono font-black">{item.quantity}</td>
                    <td className="p-2.5 border-l border-slate-200 text-center font-mono text-slate-400">________</td>
                    <td className="p-2.5 border-l border-slate-200 text-left font-mono font-bold">{formatMRU(item.costPrice)}</td>
                    <td className="p-2.5 text-left font-mono font-black">{formatMRU(item.quantity * item.costPrice)} MRU</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-8 text-xs font-bold text-slate-800">
              <div className="border-t border-slate-400 pt-2 text-center">
                توقيع واعتماد أمين المخزن: _____________________
              </div>
              <div className="border-t border-slate-400 pt-2 text-center">
                توقيع واعتماد المحاسب / الإدارة: _____________________
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / EDIT ITEM */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto custom-scrollbar text-right">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Boxes size={20} />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">
                    {editingItem ? 'تعديل بيانات المادة / المنتج' : 'إضافة مادة جديدة إلى المخزن'}
                  </h3>
                  <p className="text-xs text-slate-500">أدخل كافة التفاصيل والأسعار والكميات والمستودع</p>
                </div>
              </div>

              <button
                onClick={() => setIsItemModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveItemForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* SKU */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    رمز المنتج / الباركود (SKU)
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={formData.sku || ''}
                    onChange={(e) => setFormData({ ...formData, sku: toLatinDigits(e.target.value) })}
                    placeholder="PRD-1001"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs font-bold"
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اسم المادة / الصنف <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: أقمشة سمر سلك فاخرة"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الفئة / التصنيف</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                  >
                    {INVENTORY_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Unit */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">وحدة القياس</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                  >
                    {INVENTORY_UNITS.map(unit => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>

                {/* Cost Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    سعر الشراء / التكلفة MRU (يدوي) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required
                    value={formData.costPrice || ''}
                    onChange={(e) => setFormData({ ...formData, costPrice: parseLatinNumber(e.target.value) })}
                    placeholder="2500"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs font-bold text-slate-800 text-center"
                  />
                </div>

                {/* Selling Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    سعر البيع للجمهور MRU (يدوي) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    required
                    value={formData.sellingPrice || ''}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: parseLatinNumber(e.target.value) })}
                    placeholder="3500"
                    className="w-full px-3.5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-xl font-mono text-xs font-bold text-emerald-900 text-center"
                  />
                </div>

                {/* Current Quantity */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الكمية الافتتاحية / المتوفرة (يدوي)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    value={formData.quantity ?? ''}
                    onChange={(e) => setFormData({ ...formData, quantity: parseLatinNumber(e.target.value) })}
                    placeholder="50"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs font-black text-slate-900 text-center"
                  />
                </div>

                {/* Min Stock Alert */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    حد التنبيه عند نقص المخزون (يدوي)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={formData.minStockAlert ?? 5}
                    onChange={(e) => setFormData({ ...formData, minStockAlert: parseLatinNumber(e.target.value) })}
                    placeholder="5"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs text-center"
                  />
                </div>

                {/* Warehouse */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المستودع / المخزن</label>
                  <select
                    value={formData.warehouse}
                    onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                  >
                    {MAURITANIAN_WAREHOUSES.map(w => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>

                {/* Supplier */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المورد المعتمد</label>
                  <input
                    type="text"
                    value={formData.supplierName || ''}
                    onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
                    placeholder="مثال: شركة الاستيراد الوطنية"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ملاحظات إضافية</label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="ملاحظات حول مكان التخزين، الجودة، أو شروط الحفظ..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none focus:bg-white"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="px-5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20"
                >
                  {editingItem ? 'حفظ التعديلات' : 'إضافة المادة للمخزن'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD STOCK MOVEMENT */}
      {isMovementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl border border-slate-200 text-right">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <PackagePlus size={20} />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">تسجيل حركة مخزنية</h3>
                  <p className="text-xs text-slate-500">توثيق توريد، صرف، تالف، أو تسوية جردية</p>
                </div>
              </div>

              <button
                onClick={() => setIsMovementModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveMovement} className="space-y-4">
              {/* Select Item */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اختر المادة / الصنف</label>
                <select
                  value={movementForm.itemId}
                  onChange={(e) => {
                    const selected = inventory.find(i => i.id === e.target.value);
                    setMovementForm({
                      ...movementForm,
                      itemId: e.target.value,
                      unitPrice: selected ? (movementForm.type === 'in' ? selected.costPrice : selected.sellingPrice) : 0
                    });
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                >
                  {inventory.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.sku}) - المتوفر: {item.quantity} {item.unit}
                    </option>
                  ))}
                </select>
              </div>

              {/* Movement Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">نوع الحركة</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'in', label: 'توريد / شراء (+)', bg: 'hover:bg-emerald-50 border-emerald-200' },
                    { id: 'out', label: 'صرف / بيع (-)', bg: 'hover:bg-blue-50 border-blue-200' },
                    { id: 'damage', label: 'تالف / هالك (-)', bg: 'hover:bg-rose-50 border-rose-200' },
                    { id: 'adjustment', label: 'جرد وتسوية (=)', bg: 'hover:bg-purple-50 border-purple-200' }
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMovementForm({ ...movementForm, type: t.id as StockMovementType })}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                        movementForm.type === t.id 
                          ? 'bg-slate-900 text-white border-slate-900' 
                          : `bg-slate-50 text-slate-700 ${t.bg}`
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Quantity */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {movementForm.type === 'adjustment' ? 'الرصيد الفعلي الجديد (يدوي)' : 'الكمية (يدوي)'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    value={movementForm.quantity}
                    onChange={(e) => setMovementForm({ ...movementForm, quantity: parseLatinNumber(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs font-bold text-slate-900 text-center"
                  />
                </div>

                {/* Unit Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">سعر الوحدة MRU (يدوي)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    value={movementForm.unitPrice}
                    onChange={(e) => setMovementForm({ ...movementForm, unitPrice: parseLatinNumber(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs text-center"
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">السبب / البيان</label>
                <input
                  type="text"
                  value={movementForm.reason}
                  onChange={(e) => setMovementForm({ ...movementForm, reason: e.target.value })}
                  placeholder="مثال: شحنة جديدة من الميناء / صرف لفرع تفرغ زينة"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              {/* Reference */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رقم الفاتورة / إشعار الاستلام</label>
                <input
                  type="text"
                  dir="ltr"
                  value={movementForm.referenceInvoice}
                  onChange={(e) => setMovementForm({ ...movementForm, referenceInvoice: toLatinDigits(e.target.value) })}
                  placeholder="INV-240501 أو BL-908"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsMovementModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20"
                >
                  تأكيد الحركة وتحديث المخزن
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ITEM HISTORY MODAL */}
      {viewingHistoryItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-5 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto custom-scrollbar text-right">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-base text-slate-900">سجل حركات: {viewingHistoryItem.name}</h3>
                <span className="text-xs font-mono text-slate-500 font-bold">
                  SKU: {viewingHistoryItem.sku} • المتوفر حالياً: {viewingHistoryItem.quantity} {viewingHistoryItem.unit}
                </span>
              </div>

              <button
                onClick={() => setViewingHistoryItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {stockMovements
                .filter(m => m.itemId === viewingHistoryItem.id)
                .map((mov) => (
                  <div key={mov.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          mov.type === 'in' ? 'bg-emerald-100 text-emerald-800' :
                          mov.type === 'out' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {mov.type === 'in' ? 'توريد' : mov.type === 'out' ? 'صرف' : 'تالف'}
                        </span>
                        <span className="font-bold text-slate-800">{mov.reason || 'حركة مخزن'}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{mov.date}</span>
                    </div>

                    <div className="text-left font-mono">
                      <div className={`font-black text-sm ${mov.type === 'in' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {mov.type === 'in' ? `+${mov.quantity}` : `-${mov.quantity}`}
                      </div>
                      <div className="text-[11px] text-slate-500 font-bold">{formatMRU(mov.totalValue || 0)} MRU</div>
                    </div>
                  </div>
                ))}

              {stockMovements.filter(m => m.itemId === viewingHistoryItem.id).length === 0 && (
                <div className="p-8 text-center text-slate-400 italic text-xs">
                  لا توجد حركات مسجلة لهذا الصنف حتى الآن.
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setViewingHistoryItem(null)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-right space-y-4 shadow-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-base text-slate-900">تأكيد حذف المادة من المخزن</h3>
              <p className="text-xs text-slate-500 mt-1">هل أنت متأكد من حذف هذا الصنف نهائياً من سجلات المخزن؟</p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  onDeleteItem(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md"
              >
                نعم، حذف الصنف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
