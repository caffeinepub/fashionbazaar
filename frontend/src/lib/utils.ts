import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(priceInPaise: bigint): string {
  const amount = Number(priceInPaise) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPriceUSD(priceInCents: bigint): string {
  const amount = Number(priceInCents) / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'pending': return 'status-badge-pending';
    case 'confirmed': return 'status-badge-confirmed';
    case 'shipped': return 'status-badge-shipped';
    case 'delivered': return 'status-badge-delivered';
    case 'returned':
    case 'return_requested': return 'status-badge-returned';
    case 'cancelled': return 'status-badge-cancelled';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}
