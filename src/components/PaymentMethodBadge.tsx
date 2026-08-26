import React from 'react';
import { PaymentMethod } from '../types';
import { getPaymentMethodInfo } from '../utils/currency';
import { Smartphone, Wallet, Building2, CreditCard, Clock } from 'lucide-react';

export function PaymentMethodBadge({ method }: { method?: PaymentMethod }) {
  const info = getPaymentMethodInfo(method);

  const getIcon = () => {
    switch (info.id) {
      case 'bankily':
      case 'masrifi':
      case 'sedad':
      case 'click':
      case 'amanty':
        return <Smartphone size={12} className="shrink-0" />;
      case 'credit':
        return <Clock size={12} className="shrink-0" />;
      case 'cheque':
        return <Building2 size={12} className="shrink-0" />;
      default:
        return <Wallet size={12} className="shrink-0" />;
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${info.bg} ${info.color} ${info.border}`}>
      {getIcon()}
      <span>{info.label.split(' ')[0]}</span>
    </span>
  );
}
