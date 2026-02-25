import React, { useState } from 'react';
import { Users, Ban, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { useGetAllOrders, useBlockUser } from '../../hooks/useQueries';
import { Principal } from '@dfinity/principal';

export default function UserManagement() {
  const { data: orders, isLoading } = useGetAllOrders();
  const blockUser = useBlockUser();
  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique buyers from orders
  const buyersMap = new Map<string, { principal: Principal; orderCount: number; totalSpent: bigint }>();
  orders?.forEach(order => {
    const key = order.buyer.toString();
    if (!buyersMap.has(key)) {
      buyersMap.set(key, { principal: order.buyer, orderCount: 0, totalSpent: BigInt(0) });
    }
    const buyer = buyersMap.get(key)!;
    buyer.orderCount++;
    buyer.totalSpent += order.total;
  });

  const buyers = Array.from(buyersMap.values());
  const filteredBuyers = buyers.filter(b =>
    !searchQuery || b.principal.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">User Management</h1>
        <p className="text-muted-foreground text-sm mt-1">{buyers.length} registered buyers</p>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredBuyers.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No users found</h3>
          <p className="text-muted-foreground text-sm">Users will appear here once they place orders</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">User Principal</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Orders</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Total Spent</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBuyers.map((buyer) => (
                  <tr key={buyer.principal.toString()} className="hover:bg-secondary/50">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs">{buyer.principal.toString().slice(0, 25)}...</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{buyer.orderCount}</td>
                    <td className="px-4 py-3 text-sm font-medium">
                      ${(Number(buyer.totalSpent) / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="outline" className="gap-1 text-destructive border-destructive hover:bg-destructive/10 h-8">
                              <Ban className="h-3 w-3" />
                              Block
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Block User</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to block this user? This will remove their profile.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => blockUser.mutate(buyer.principal)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Block User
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
