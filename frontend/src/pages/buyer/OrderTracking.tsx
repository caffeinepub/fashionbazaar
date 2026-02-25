import React from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { ChevronLeft, Package, CheckCircle, Truck, Home, RotateCcw, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetAllOrders, useRequestReturn } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Package },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
];

function getStepIndex(status: string): number {
  const idx = STATUS_STEPS.findIndex(s => s.key === status);
  return idx === -1 ? 0 : idx;
}

export default function OrderTracking() {
  // Use strict: false to avoid route ID mismatch with nested layout routes
  const { orderId } = useParams({ strict: false }) as { orderId: string };
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: allOrders, isLoading } = useGetAllOrders();
  const requestReturn = useRequestReturn();

  const order = allOrders?.find(o => o.id === orderId);
  const currentStep = order ? getStepIndex(order.status) : 0;
  const isDelivered = order?.status === 'delivered';
  const isReturnRequested = order?.status === 'return_requested';
  const isCancelled = order?.status === 'cancelled';

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-32 w-full rounded-xl mb-4" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display font-bold text-2xl mb-2">Order Not Found</h2>
        <Button onClick={() => navigate({ to: '/buyer/orders' })}>Back to Orders</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/buyer/orders' })} className="mb-4 gap-2">
        <ChevronLeft className="h-4 w-4" />
        Back to Orders
      </Button>

      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl">Order Details</h1>
        <Badge className={`border ${getStatusColor(order.status)}`} variant="outline">
          {order.status.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      {/* Order Info */}
      <div className="bg-card rounded-xl shadow-card p-5 mb-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Order ID</p>
            <p className="font-mono text-sm font-medium">{order.id}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="font-bold text-lg">{formatPriceUSD(order.total)}</p>
          </div>
        </div>

        {/* Tracking Steps */}
        {!isCancelled && (
          <div className="mt-4">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 right-0 top-5 h-0.5 bg-border" />
              <div
                className="absolute left-0 top-5 h-0.5 bg-primary transition-all duration-500"
                style={{ width: `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` }}
              />
              {STATUS_STEPS.map((step, i) => {
                const Icon = step.icon;
                const isCompleted = i <= currentStep;
                const isCurrent = i === currentStep;
                return (
                  <div key={step.key} className="flex flex-col items-center gap-2 relative z-10">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isCompleted
                        ? 'bg-primary border-primary text-primary-foreground'
                        : 'bg-card border-border text-muted-foreground'
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className={`text-xs font-medium text-center ${isCurrent ? 'text-primary' : isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="flex items-center gap-2 mt-4 p-3 bg-destructive/10 rounded-lg">
            <XCircle className="h-5 w-5 text-destructive" />
            <span className="text-sm text-destructive font-medium">This order has been cancelled</span>
          </div>
        )}
      </div>

      {/* Products */}
      <div className="bg-card rounded-xl shadow-card p-5 mb-5">
        <h2 className="font-semibold mb-4">Items Ordered</h2>
        <div className="space-y-4">
          {order.products.map((product, i) => {
            const imgUrl = product.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
            return (
              <div key={i} className="flex gap-4 items-center">
                <img
                  src={imgUrl}
                  alt={product.name}
                  className="w-16 h-16 rounded-lg object-cover border border-border"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                  }}
                />
                <div className="flex-1">
                  <p className="font-medium text-sm">{product.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{product.category}</p>
                </div>
                <span className="font-semibold text-sm">{formatPriceUSD(product.price)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Return Button */}
      {isDelivered && !isReturnRequested && (
        <div className="bg-card rounded-xl shadow-card p-5">
          <h2 className="font-semibold mb-2">Return Policy</h2>
          <p className="text-sm text-muted-foreground mb-4">
            You can request a return within 7 days of delivery.
          </p>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => requestReturn.mutate(order.id)}
            disabled={requestReturn.isPending}
          >
            <RotateCcw className="h-4 w-4" />
            {requestReturn.isPending ? 'Submitting...' : 'Request Return'}
          </Button>
        </div>
      )}

      {isReturnRequested && (
        <div className="bg-card rounded-xl shadow-card p-5">
          <div className="flex items-center gap-2 text-warning">
            <RotateCcw className="h-5 w-5" />
            <span className="font-medium">Return Requested</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Your return request has been submitted and is being processed.
          </p>
        </div>
      )}
    </div>
  );
}
