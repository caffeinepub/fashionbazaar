import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Package, ChevronRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetAllOrders } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';

export default function OrderHistory() {
  const { identity } = useInternetIdentity();
  const { data: allOrders, isLoading } = useGetAllOrders();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter orders for current buyer
  const myOrders = allOrders?.filter(order =>
    order.buyer.toString() === identity?.getPrincipal().toString()
  ) || [];

  const filteredOrders = myOrders.filter(order => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSearch = !searchQuery || order.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-2xl mb-6">My Orders</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card rounded-xl p-5">
              <Skeleton className="h-5 w-1/3 mb-3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="font-display font-bold text-2xl mb-6">My Orders</h1>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by order ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="returned">Returned</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No orders found</h3>
          <p className="text-muted-foreground text-sm">
            {myOrders.length === 0 ? "You haven't placed any orders yet." : 'No orders match your filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-card rounded-xl shadow-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-foreground text-sm">Order #{order.id.slice(0, 12)}...</span>
                    <Badge className={`text-xs border ${getStatusColor(order.status)}`} variant="outline">
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.products.length} item{order.products.length !== 1 ? 's' : ''}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="font-bold text-foreground">{formatPriceUSD(order.total)}</span>
                  </div>
                  {/* Product thumbnails */}
                  <div className="flex gap-2 mt-3">
                    {order.products.slice(0, 4).map((product, i) => {
                      const imgUrl = product.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
                      return (
                        <img
                          key={i}
                          src={imgUrl}
                          alt={product.name}
                          className="w-12 h-12 rounded-lg object-cover border border-border"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                          }}
                        />
                      );
                    })}
                    {order.products.length > 4 && (
                      <div className="w-12 h-12 rounded-lg bg-secondary border border-border flex items-center justify-center text-xs text-muted-foreground">
                        +{order.products.length - 4}
                      </div>
                    )}
                  </div>
                </div>
                <Link
                  to="/buyer/order/$orderId"
                  params={{ orderId: order.id }}
                  className="flex items-center gap-1 text-primary text-sm font-medium hover:underline flex-shrink-0"
                >
                  View Details
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
