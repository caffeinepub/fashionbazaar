import React from 'react';
import { Link } from '@tanstack/react-router';
import { XCircle, ShoppingCart, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentFailure() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="h-10 w-10 text-destructive" />
        </div>
        <h1 className="font-display font-bold text-3xl text-foreground mb-3">
          Payment Failed
        </h1>
        <p className="text-muted-foreground mb-4">
          Your payment could not be processed. This could be due to:
        </p>
        <ul className="text-sm text-muted-foreground text-left bg-secondary rounded-lg p-4 mb-8 space-y-1">
          <li>• Insufficient funds in your account</li>
          <li>• Incorrect card details</li>
          <li>• Card declined by your bank</li>
          <li>• Network or connection issues</li>
        </ul>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg">
            <Link to="/buyer/checkout">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/buyer/cart">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Back to Cart
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
