import React, { useState } from 'react';
import { Store, CheckCircle, XCircle, Ban, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { useGetAllOrders, useApproveSeller, useRejectSeller, useBlockUser } from '../../hooks/useQueries';
import { Principal } from '@dfinity/principal';

export default function SellerManagement() {
  const { data: orders, isLoading } = useGetAllOrders();
  const approveSeller = useApproveSeller();
  const rejectSeller = useRejectSeller();
  const blockUser = useBlockUser();
  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique sellers from orders
  const sellersMap = new Map<string, { principal: Principal; productCount: number; orderCount: number }>();
  orders?.forEach(order => {
    order.products.forEach(product => {
      const key = product.seller.toString();
      if (!sellersMap.has(key)) {
        sellersMap.set(key, { principal: product.seller, productCount: 0, orderCount: 0 });
      }
      const seller = sellersMap.get(key)!;
      seller.productCount++;
    });
    order.products.forEach(product => {
      const key = product.seller.toString();
      const seller = sellersMap.get(key);
      if (seller) seller.orderCount++;
    });
  });

  const sellers = Array.from(sellersMap.values());
  const filteredSellers = sellers.filter(s =>
    !searchQuery || s.principal.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">Seller Management</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage seller approvals and accounts</p>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search sellers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredSellers.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No sellers found</h3>
          <p className="text-muted-foreground text-sm">Sellers will appear here once they register</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Seller Principal</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Products</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Orders</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSellers.map((seller) => (
                  <tr key={seller.principal.toString()} className="hover:bg-secondary/50">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs text-foreground">{seller.principal.toString().slice(0, 20)}...</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{seller.productCount}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{seller.orderCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 text-success border-success hover:bg-success/10 h-8"
                          onClick={() => approveSeller.mutate(seller.principal)}
                          disabled={approveSeller.isPending}
                        >
                          <CheckCircle className="h-3 w-3" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 text-destructive border-destructive hover:bg-destructive/10 h-8"
                          onClick={() => rejectSeller.mutate(seller.principal)}
                          disabled={rejectSeller.isPending}
                        >
                          <XCircle className="h-3 w-3" />
                          Reject
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground">
                              <Ban className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Block Seller</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to block this seller? This will remove their profile.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => blockUser.mutate(seller.principal)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Block
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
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
