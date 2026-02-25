import React, { useState } from 'react';
import { DollarSign, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useListSellerOrders, useListWithdrawalRequests, useSubmitWithdrawalRequest } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';
import { toast } from 'sonner';

const COMMISSION_RATE = 0.15;

export default function EarningsWithdrawals() {
  const { data: orders, isLoading: ordersLoading } = useListSellerOrders();
  const { data: withdrawals, isLoading: withdrawalsLoading } = useListWithdrawalRequests();
  const submitWithdrawal = useSubmitWithdrawalRequest();
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0;
  const totalCommission = totalRevenue * COMMISSION_RATE;
  const totalWithdrawn = withdrawals?.filter(w => w.status === 'approved').reduce((sum, w) => sum + Number(w.amount), 0) ?? 0;
  const pendingWithdrawals = withdrawals?.filter(w => w.status === 'pending').reduce((sum, w) => sum + Number(w.amount), 0) ?? 0;
  const availableBalance = Math.max(0, totalRevenue - totalCommission - totalWithdrawn - pendingWithdrawals);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    const amountInCents = Math.round(amount * 100);
    if (amountInCents > availableBalance) {
      toast.error('Amount exceeds available balance');
      return;
    }
    await submitWithdrawal.mutateAsync(BigInt(amountInCents));
    setWithdrawAmount('');
  };

  const getWithdrawalStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-destructive" />;
      default: return <Clock className="h-4 w-4 text-warning" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">Earnings & Withdrawals</h1>
        <p className="text-muted-foreground text-sm mt-1">Track your earnings and request withdrawals</p>
      </div>

      {/* Earnings Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: totalRevenue, icon: TrendingUp, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Commission (15%)', value: totalCommission, icon: DollarSign, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Total Withdrawn', value: totalWithdrawn, icon: CheckCircle, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Available Balance', value: availableBalance, icon: DollarSign, color: 'text-chart-5', bg: 'bg-chart-5/10' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="shadow-card">
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                {ordersLoading ? (
                  <Skeleton className="h-7 w-24 mb-1" />
                ) : (
                  <p className="font-display font-bold text-xl text-foreground">
                    {formatPriceUSD(BigInt(Math.round(stat.value)))}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Withdrawal Request Form */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Request Withdrawal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-secondary rounded-lg p-4 mb-4">
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="font-display font-bold text-2xl text-foreground mt-1">
                {formatPriceUSD(BigInt(Math.round(availableBalance)))}
              </p>
            </div>

            {pendingWithdrawals > 0 && (
              <div className="flex items-center gap-2 bg-warning/10 text-warning rounded-lg p-3 mb-4 text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>You have {formatPriceUSD(BigInt(Math.round(pendingWithdrawals)))} pending withdrawal</span>
              </div>
            )}

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="space-y-2">
                <Label>Withdrawal Amount (USD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="Enter amount"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={submitWithdrawal.isPending || availableBalance <= 0}
              >
                {submitWithdrawal.isPending ? 'Submitting...' : 'Request Withdrawal'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Withdrawal History */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Withdrawal History</CardTitle>
          </CardHeader>
          <CardContent>
            {withdrawalsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !withdrawals || withdrawals.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No withdrawal requests yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {withdrawals.map((w, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-3">
                      {getWithdrawalStatusIcon(w.status)}
                      <div>
                        <p className="font-medium text-sm">{formatPriceUSD(w.amount)}</p>
                        <p className="text-xs text-muted-foreground capitalize">{w.status}</p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        w.status === 'approved' ? 'border-success text-success' :
                        w.status === 'rejected' ? 'border-destructive text-destructive' :
                        'border-warning text-warning'
                      }
                    >
                      {w.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
