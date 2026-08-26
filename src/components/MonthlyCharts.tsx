import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Wallet } from 'lucide-react';
import { AnyTransaction, Sale, Expense } from '../types';
import { formatMRU, formatMRO, getPaymentMethodInfo } from '../utils/currency';

function CustomChartTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const sales = Number(payload.find((p: any) => p.dataKey === 'sales')?.value || 0);
    const expenses = Number(payload.find((p: any) => p.dataKey === 'expenses')?.value || 0);
    const salaries = Number(payload.find((p: any) => p.dataKey === 'salaries')?.value || 0);
    const totalCosts = expenses + salaries;
    const net = sales - totalCosts;

    return (
      <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl text-right font-tajawal min-w-[210px] z-50 border border-slate-700">
        <div className="font-bold text-slate-200 text-xs border-b border-slate-700 pb-1.5 mb-2 flex items-center justify-between">
          <span className="text-emerald-400 font-bold">{label}</span>
          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-bold">تقرير مالي</span>
        </div>
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between items-center text-emerald-400">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
              المبيعات:
            </span>
            <span className="font-mono font-bold">{formatMRU(sales)} MRU</span>
          </div>
          <div className="flex justify-between items-center text-rose-400">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0"></span>
              المصاريف:
            </span>
            <span className="font-mono font-bold">{formatMRU(expenses)} MRU</span>
          </div>
          <div className="flex justify-between items-center text-amber-400">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
              الرواتب:
            </span>
            <span className="font-mono font-bold">{formatMRU(salaries)} MRU</span>
          </div>
          <div className="border-t border-slate-700 pt-1.5 mt-1.5 flex justify-between items-center font-bold">
            <span className="text-slate-400 text-[11px]">صافي الأرباح:</span>
            <span className={`font-mono text-xs ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatMRU(net)} MRU
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export function MonthlyCharts({ 
  monthlyData, 
  transactions 
}: { 
  monthlyData: Array<{ name: string; sales: number; expenses: number; salaries: number; sortKey: number }>;
  transactions: AnyTransaction[];
}) {
  // Payment methods breakdown for sales
  const sales = transactions.filter(t => t.type === 'sale') as Sale[];
  const paymentBreakdownMap = new Map<string, number>();

  sales.forEach(s => {
    const method = s.paymentMethod || 'cash';
    const current = paymentBreakdownMap.get(method) || 0;
    paymentBreakdownMap.set(method, current + s.amount);
  });

  const paymentData = Array.from(paymentBreakdownMap.entries()).map(([method, value]) => {
    const info = getPaymentMethodInfo(method as any);
    return {
      name: info.label.split(' ')[0],
      value,
      method
    };
  });

  const PAYMENT_COLORS = ['#059669', '#4f46e5', '#0284c7', '#0891b2', '#0d9488', '#64748b', '#e11d48', '#d97706'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Main Bar Chart (2 cols) */}
      <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <BarChart3 size={18} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800">المقارنة المالية الشهرية (أوقية جديدة MRU)</h3>
              <p className="text-[10px] text-slate-400">مقارنة بصرية شاملة بين المبيعات والمصاريف والرواتب</p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                fontSize={10} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
                tick={{ fill: '#64748b', fontWeight: 600 }}
              />
              <YAxis 
                fontSize={10} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
                tick={{ fill: '#64748b' }} 
                tickFormatter={(val) => Number(val).toLocaleString()}
              />
              <ChartTooltip content={<CustomChartTooltip />} />
              <Legend 
                iconType="circle" 
                wrapperStyle={{ paddingTop: '6px' }}
                formatter={(value) => <span className="text-[11px] font-bold text-slate-700 mx-1">{value}</span>}
              />
              <Bar dataKey="sales" name="المبيعات" fill="#059669" radius={[5, 5, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expenses" name="المصاريف" fill="#e11d48" radius={[5, 5, 0, 0]} maxBarSize={28} />
              <Bar dataKey="salaries" name="الرواتب" fill="#d97706" radius={[5, 5, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment methods breakdown (1 col) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <Wallet size={18} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800">توزيع مبيعات وسائل الدفع</h3>
            <p className="text-[10px] text-slate-400">بنكيلي، مصرفي، السداد، كاش...</p>
          </div>
        </div>

        {paymentData.length > 0 ? (
          <div className="flex flex-col items-center justify-center my-auto py-2">
            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={58}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {paymentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip 
                    formatter={(val: any) => [`${formatMRU(Number(val))} MRU`, 'الإجمالي']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Badges Legend */}
            <div className="flex flex-wrap gap-1.5 justify-center mt-2">
              {paymentData.map((p, idx) => (
                <span 
                  key={p.name}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold border border-slate-200 flex items-center gap-1 text-slate-700 bg-slate-50"
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PAYMENT_COLORS[idx % PAYMENT_COLORS.length] }}></span>
                  {p.name}: {formatMRU(p.value)}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 text-xs italic">
            لا توجد مبيعات مسجلة حتى الآن
          </div>
        )}
      </div>
    </div>
  );
}
