import React, { useState } from 'react';
import { ShoppingBag, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { useGetAllOrders } from '../../hooks/useQueries';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';

const COMMISSION_RATE = 0.15;

export default function OrderOverview() {
  const { data: orders, isLoading } = useGetAllOrders();
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredOrders = (orders || []).filter(o =>
    statusFilter === 'all' || o.status === statusFilter
  );

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + Number(o.total), 0);
  const totalCommission = totalRevenue * COMMISSION_RATE;

  const handleExportCSV = () => {
    const rows = [
      ['Order ID', 'Buyer', 'Items', 'Total', 'Commission', 'Status'],
      ...filteredOrders.map(o => [
        o.id,
        o.buyer.toString().slice(0, 20),
        o.products.length.toString(),
        (Number(o.total) / 100).toFixed(2),
        (Number(o.total) * COMMISSION_RATE / 100).toFixed(2),
        o.status,
      ]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Order Overview</h1>
          <p className="text-muted-foreground text-sm mt-1">All platform orders</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExportCSV}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Orders</p>
            <p className="font-display font-bold text-2xl text-foreground mt-1">{filteredOrders.length}</p>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Revenue</p>
            <p className="font-display font-bold text-2xl text-foreground mt-1">
              {formatPriceUSD(BigInt(Math.round(totalRevenue)))}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Commission (15%)</p>
            <p className="font-display font-bold text-2xl text-success mt-1">
              {formatPriceUSD(BigInt(Math.round(totalCommission)))}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No orders found</h3>
          <p className="text-muted-foreground text-sm">Orders will appear here once customers start purchasing</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Order ID</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Buyer</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Items</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Total</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Commission</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-secondary/50">
                    <td className="px-4 py-3 font-mono text-xs">{order.id.slice(0, 14)}...</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {order.buyer.toString().slice(0, 12)}...
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{order.products.length}</td>
                    <td className="px-4 py-3 text-sm font-medium">{formatPriceUSD(order.total)}</td>
                    <td className="px-4 py-3 text-sm text-success">
                      {formatPriceUSD(BigInt(Math.round(Number(order.total) * COMMISSION_RATE)))}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-xs border ${getStatusColor(order.status)}`} variant="outline">
                        {order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
