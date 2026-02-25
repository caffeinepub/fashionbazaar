import React, { useEffect } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { CheckCircle, Package, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-success" />
        </div>
        <h1 className="font-display font-bold text-3xl text-foreground mb-3">
          Payment Successful!
        </h1>
        <p className="text-muted-foreground mb-8">
          Thank you for your purchase! Your order has been placed and is being processed.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg">
            <Link to="/buyer/orders">
              <Package className="h-4 w-4 mr-2" />
              View My Orders
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/buyer/home">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Continue Shopping
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
