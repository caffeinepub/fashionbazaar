import React from 'react';
import { Link } from '@tanstack/react-router';
import { DollarSign, ShoppingBag, Package, TrendingUp, ChevronRight, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useListSellerOrders, useListWithdrawalRequests } from '../../hooks/useQueries';
import { formatPriceUSD, getStatusColor } from '../../lib/utils';

export default function SellerDashboard() {
  const { data: orders, isLoading: ordersLoading } = useListSellerOrders();
  const { data: withdrawals } = useListWithdrawalRequests();

  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0;
  const commissionRate = 0.15;
  const totalCommission = totalRevenue * commissionRate;
  const pendingOrders = orders?.filter(o => o.status === 'pending' || o.status === 'confirmed').length ?? 0;
  const pendingWithdrawals = withdrawals?.filter(w => w.status === 'pending').reduce((sum, w) => sum + Number(w.amount), 0) ?? 0;
  const availableBalance = totalRevenue - totalCommission - pendingWithdrawals;

  const stats = [
    {
      title: 'Total Revenue',
      value: formatPriceUSD(BigInt(Math.round(totalRevenue))),
      icon: DollarSign,
      color: 'text-success',
      bg: 'bg-success/10',
    },
    {
      title: 'Commission Paid (15%)',
      value: formatPriceUSD(BigInt(Math.round(totalCommission))),
      icon: TrendingUp,
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders.toString(),
      icon: ShoppingBag,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      title: 'Available Balance',
      value: formatPriceUSD(BigInt(Math.max(0, Math.round(availableBalance)))),
      icon: Package,
      color: 'text-chart-5',
      bg: 'bg-chart-5/10',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">Seller Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your store performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
                {ordersLoading ? (
                  <Skeleton className="h-7 w-24 mb-1" />
                ) : (
                  <p className="font-display font-bold text-xl text-foreground">{stat.value}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to="/seller/products">
                Manage Products
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to="/seller/orders">
                View Orders
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to="/seller/earnings">
                Earnings & Withdrawals
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="space-y-3">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">#{order.id.slice(0, 8)}...</p>
                      <p className="text-xs text-muted-foreground">{formatPriceUSD(order.total)}</p>
                    </div>
                    <Badge className={`text-xs border ${getStatusColor(order.status)}`} variant="outline">
                      {order.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
