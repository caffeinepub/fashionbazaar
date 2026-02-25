import React from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetCart, useRemoveFromCart } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';

export default function Cart() {
  const navigate = useNavigate();
  const { data: cartItems, isLoading } = useGetCart();
  const removeFromCart = useRemoveFromCart();

  const total = cartItems?.reduce((sum, item) => sum + Number(item.price), 0) ?? 0;
  const tax = total * 0.18;
  const grandTotal = total + tax;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-2xl mb-6">Shopping Cart</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card rounded-xl p-4 flex gap-4">
              <Skeleton className="w-24 h-24 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <ShoppingCart className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
        <h2 className="font-display font-bold text-2xl mb-3">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Add some products to get started!</p>
        <Button asChild size="lg">
          <Link to="/buyer/home">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="font-display font-bold text-2xl mb-6">
        Shopping Cart <span className="text-muted-foreground font-normal text-lg">({cartItems.length} items)</span>
      </h1>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {cartItems.map((item, index) => {
            const imageUrl = item.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
            return (
              <div key={`${item.id}-${index}`} className="bg-card rounded-xl shadow-card p-4 flex gap-4">
                <Link to="/buyer/product/$productId" params={{ productId: item.id }}>
                  <img
                    src={imageUrl}
                    alt={item.name}
                    className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                    }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to="/buyer/product/$productId" params={{ productId: item.id }}>
                    <h3 className="font-medium text-foreground hover:text-primary transition-colors line-clamp-2">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-muted-foreground capitalize mt-1">{item.category}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-foreground">{formatPriceUSD(item.price)}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive h-8 w-8 p-0"
                      onClick={() => removeFromCart.mutate(item.id)}
                      disabled={removeFromCart.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-xl shadow-card p-5 sticky top-24">
            <h2 className="font-semibold text-foreground mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cartItems.length} items)</span>
                <span>{formatPriceUSD(BigInt(Math.round(total)))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (18%)</span>
                <span>{formatPriceUSD(BigInt(Math.round(tax)))}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>Delivery</span>
                <span>FREE</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatPriceUSD(BigInt(Math.round(grandTotal)))}</span>
              </div>
            </div>
            <Button
              className="w-full mt-5 gap-2"
              size="lg"
              onClick={() => navigate({ to: '/buyer/checkout' })}
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" className="w-full mt-2" asChild>
              <Link to="/buyer/home">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
