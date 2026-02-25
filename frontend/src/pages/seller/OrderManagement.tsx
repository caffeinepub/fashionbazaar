import React, { useState } from 'react';
import { ShoppingBag, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useListSellerOrders, useMarkOrderShipped } from '../../hooks/useQueries';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';

export default function OrderManagement() {
  const { data: orders, isLoading } = useListSellerOrders();
  const markShipped = useMarkOrderShipped();
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = (orders || []).filter(o =>
    statusFilter === 'all' || o.status === statusFilter
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Orders</h1>
          <p className="text-muted-foreground text-sm mt-1">{orders?.length ?? 0} total orders</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No orders found</h3>
          <p className="text-muted-foreground text-sm">Orders will appear here when customers purchase your products</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-card rounded-xl shadow-card p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-semibold text-sm">Order #{order.id.slice(0, 12)}...</span>
                    <Badge className={`text-xs border ${getStatusColor(order.status)}`} variant="outline">
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.products.length} item{order.products.length !== 1 ? 's' : ''} · {formatPriceUSD(order.total)}
                  </p>
                </div>
                {(order.status === 'confirmed' || order.status === 'pending') && (
                  <Button
                    size="sm"
                    className="gap-2 flex-shrink-0"
                    onClick={() => markShipped.mutate(order.id)}
                    disabled={markShipped.isPending}
                  >
                    <Truck className="h-4 w-4" />
                    Mark Shipped
                  </Button>
                )}
              </div>

              {/* Products */}
              <div className="flex gap-2 overflow-x-auto">
                {order.products.map((product, i) => {
                  const imgUrl = product.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
                  return (
                    <div key={i} className="flex-shrink-0 flex items-center gap-2 bg-secondary rounded-lg p-2">
                      <img
                        src={imgUrl}
                        alt={product.name}
                        className="w-10 h-10 rounded object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                        }}
                      />
                      <div>
                        <p className="text-xs font-medium line-clamp-1 max-w-24">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{formatPriceUSD(product.price)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
