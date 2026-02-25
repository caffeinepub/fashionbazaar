import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { useGetAllOrders, useApproveRefund, useHandleDispute } from '../../hooks/useQueries';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';
import type { Order } from '../../backend';

export default function DisputesRefunds() {
  const { data: orders, isLoading } = useGetAllOrders();
  const approveRefund = useApproveRefund();
  const handleDispute = useHandleDispute();

  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Show orders with return_requested or refunded status as disputes
  const disputeOrders = (orders || []).filter(o =>
    o.status === 'return_requested' || o.status === 'refunded' || o.status === 'cancelled'
  );

  const filteredDisputes = disputeOrders.filter(o =>
    statusFilter === 'all' || o.status === statusFilter
  );

  const openDetail = (order: Order) => {
    setSelectedOrder(order);
    setDetailOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Disputes & Refunds</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {disputeOrders.length} dispute{disputeOrders.length !== 1 ? 's' : ''} to review
          </p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Disputes</SelectItem>
            <SelectItem value="return_requested">Return Requested</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredDisputes.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No disputes found</h3>
          <p className="text-muted-foreground text-sm">Disputes and return requests will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDisputes.map((order) => (
            <div key={order.id} className="bg-card rounded-xl shadow-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-sm">Order #{order.id.slice(0, 12)}...</span>
                    <Badge className={`text-xs border ${getStatusColor(order.status)}`} variant="outline">
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Buyer: {order.buyer.toString().slice(0, 20)}...
                  </p>
                  <p className="text-sm font-medium mt-1">{formatPriceUSD(order.total)}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 h-8"
                    onClick={() => openDetail(order)}
                  >
                    <Eye className="h-3 w-3" />
                    View
                  </Button>
                  {order.status === 'return_requested' && (
                    <>
                      <Button
                        size="sm"
                        className="gap-1 h-8 bg-success hover:bg-success/90 text-success-foreground"
                        onClick={() => approveRefund.mutate(order.id)}
                        disabled={approveRefund.isPending}
                      >
                        <CheckCircle className="h-3 w-3" />
                        Approve Refund
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 h-8 text-destructive border-destructive hover:bg-destructive/10"
                        onClick={() => handleDispute.mutate({ orderId: order.id, resolution: 'rejected' })}
                        disabled={handleDispute.isPending}
                      >
                        <XCircle className="h-3 w-3" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Order #{selectedOrder?.id.slice(0, 16)}...
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge className={`mt-1 border ${getStatusColor(selectedOrder.status)}`} variant="outline">
                    {selectedOrder.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Total</p>
                  <p className="font-bold mt-1">{formatPriceUSD(selectedOrder.total)}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Items</p>
                <div className="space-y-2">
                  {selectedOrder.products.map((product, i) => {
                    const imgUrl = product.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
                    return (
                      <div key={i} className="flex gap-3 items-center bg-secondary rounded-lg p-2">
                        <img
                          src={imgUrl}
                          alt={product.name}
                          className="w-10 h-10 rounded object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                          }}
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{formatPriceUSD(product.price)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
