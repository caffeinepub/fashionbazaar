import React, { useState } from 'react';
import { Wallet, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { useListWithdrawalRequests, useApproveWithdrawal, useRejectWithdrawal } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';

export default function WithdrawalApprovals() {
  const { data: withdrawals, isLoading } = useListWithdrawalRequests();
  const approveWithdrawal = useApproveWithdrawal();
  const rejectWithdrawal = useRejectWithdrawal();
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredWithdrawals = (withdrawals || []).filter(w =>
    statusFilter === 'all' || w.status === statusFilter
  );

  const pendingTotal = (withdrawals || [])
    .filter(w => w.status === 'pending')
    .reduce((sum, w) => sum + Number(w.amount), 0);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'approved': return 'border-success text-success';
      case 'rejected': return 'border-destructive text-destructive';
      default: return 'border-warning text-warning';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Withdrawal Approvals</h1>
          <p className="text-muted-foreground text-sm mt-1">Review and approve seller withdrawal requests</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Pending Total */}
      {pendingTotal > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-warning flex-shrink-0" />
          <div>
            <p className="font-medium text-sm text-foreground">
              Total Pending: {formatPriceUSD(BigInt(Math.round(pendingTotal)))}
            </p>
            <p className="text-xs text-muted-foreground">
              {(withdrawals || []).filter(w => w.status === 'pending').length} withdrawal request(s) awaiting approval
            </p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredWithdrawals.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No withdrawal requests</h3>
          <p className="text-muted-foreground text-sm">Seller withdrawal requests will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredWithdrawals.map((withdrawal, index) => (
            <div key={index} className="bg-card rounded-xl shadow-card p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-lg">{formatPriceUSD(withdrawal.amount)}</span>
                    <Badge variant="outline" className={`text-xs ${getStatusBadgeClass(withdrawal.status)}`}>
                      {withdrawal.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">
                    Seller: {withdrawal.seller.toString().slice(0, 25)}...
                  </p>
                </div>

                {withdrawal.status === 'pending' && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          className="gap-1 h-8 bg-success hover:bg-success/90 text-success-foreground"
                          disabled={approveWithdrawal.isPending}
                        >
                          <CheckCircle className="h-3 w-3" />
                          Approve
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Approve Withdrawal</AlertDialogTitle>
                          <AlertDialogDescription>
                            Approve withdrawal of {formatPriceUSD(withdrawal.amount)} for seller{' '}
                            {withdrawal.seller.toString().slice(0, 20)}...?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => approveWithdrawal.mutate(withdrawal.seller)}
                            className="bg-success text-success-foreground hover:bg-success/90"
                          >
                            Approve
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 h-8 text-destructive border-destructive hover:bg-destructive/10"
                      onClick={() => rejectWithdrawal.mutate(withdrawal.seller)}
                      disabled={rejectWithdrawal.isPending}
                    >
                      <XCircle className="h-3 w-3" />
                      Reject
                    </Button>
                  </div>
                )}

                {withdrawal.status === 'approved' && (
                  <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                )}
                {withdrawal.status === 'rejected' && (
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
