import React from 'react';
import { ShoppingBag, Users, Store, DollarSign, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetAllOrders, useIsStripeConfigured } from '../../hooks/useQueries';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';
import StripeSetup from '../../components/admin/StripeSetup';

const COMMISSION_RATE = 0.15;

export default function AdminDashboard() {
  const { data: orders, isLoading } = useGetAllOrders();
  const { data: stripeConfigured } = useIsStripeConfigured();

  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0;
  const totalCommission = totalRevenue * COMMISSION_RATE;
  const uniqueBuyers = new Set(orders?.map(o => o.buyer.toString())).size;
  const uniqueSellers = new Set(orders?.flatMap(o => o.products.map(p => p.seller.toString()))).size;

  const stats = [
    { label: 'Total Orders', value: (orders?.length ?? 0).toString(), icon: ShoppingBag, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Total Revenue', value: formatPriceUSD(BigInt(Math.round(totalRevenue))), icon: DollarSign, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Commission Earned', value: formatPriceUSD(BigInt(Math.round(totalCommission))), icon: TrendingUp, color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'Active Buyers', value: uniqueBuyers.toString(), icon: Users, color: 'text-chart-5', bg: 'bg-chart-5/10' },
    { label: 'Active Sellers', value: uniqueSellers.toString(), icon: Store, color: 'text-chart-2', bg: 'bg-chart-2/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform overview and management</p>
      </div>

      {/* Stripe Setup Alert */}
      {stripeConfigured === false && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-sm text-foreground">Stripe Not Configured</p>
            <p className="text-sm text-muted-foreground mt-1">Configure Stripe to enable payments on the platform.</p>
          </div>
          <StripeSetup />
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="shadow-card">
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                {isLoading ? (
                  <Skeleton className="h-7 w-20 mb-1" />
                ) : (
                  <p className="font-display font-bold text-xl text-foreground">{stat.value}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Orders */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !orders || orders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground">Order ID</th>
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground">Items</th>
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground">Total</th>
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground">Commission</th>
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.slice(0, 10).map((order) => (
                    <tr key={order.id} className="hover:bg-secondary/50">
                      <td className="py-3 text-sm font-mono">#{order.id.slice(0, 10)}...</td>
                      <td className="py-3 text-sm text-muted-foreground">{order.products.length} items</td>
                      <td className="py-3 text-sm font-medium">{formatPriceUSD(order.total)}</td>
                      <td className="py-3 text-sm text-success">
                        {formatPriceUSD(BigInt(Math.round(Number(order.total) * COMMISSION_RATE)))}
                      </td>
                      <td className="py-3">
                        <Badge className={`text-xs border ${getStatusColor(order.status)}`} variant="outline">
                          {order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
