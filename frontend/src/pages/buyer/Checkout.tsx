import React, { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { CreditCard, MapPin, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useGetCart, useCreateCheckoutSession } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';
import type { ShoppingItem } from '../../backend';
import { toast } from 'sonner';

export default function Checkout() {
  const navigate = useNavigate();
  const { data: cartItems, isLoading } = useGetCart();
  const createCheckoutSession = useCreateCheckoutSession();

  const [address, setAddress] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
  });

  const total = cartItems?.reduce((sum, item) => sum + Number(item.price), 0) ?? 0;
  const tax = total * 0.18;
  const grandTotal = total + tax;

  const handleCheckout = async () => {
    if (!cartItems || cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    const shoppingItems: ShoppingItem[] = cartItems.map(item => ({
      productName: item.name,
      productDescription: item.description || item.name,
      currency: 'usd',
      quantity: BigInt(1),
      priceInCents: item.price,
    }));

    const session = await createCheckoutSession.mutateAsync(shoppingItems);
    if (!session?.url) {
      toast.error('Failed to create checkout session');
      return;
    }
    window.location.href = session.url;
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 flex items-center justify-center min-h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="font-display font-bold text-2xl mb-4">Your cart is empty</h2>
        <Button asChild><Link to="/buyer/home">Continue Shopping</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/buyer/cart' })} className="mb-6 gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Button>

      <h1 className="font-display font-bold text-2xl mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Shipping Address */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl shadow-card p-6">
            <div className="flex items-center gap-2 mb-5">
              <MapPin className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Shipping Address</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label>Full Name</Label>
                <Input
                  placeholder="John Doe"
                  value={address.name}
                  onChange={(e) => setAddress(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Street Address</Label>
                <Input
                  placeholder="123 Main St"
                  value={address.street}
                  onChange={(e) => setAddress(prev => ({ ...prev, street: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  placeholder="New York"
                  value={address.city}
                  onChange={(e) => setAddress(prev => ({ ...prev, city: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  placeholder="NY"
                  value={address.state}
                  onChange={(e) => setAddress(prev => ({ ...prev, state: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>ZIP Code</Label>
                <Input
                  placeholder="10001"
                  value={address.zip}
                  onChange={(e) => setAddress(prev => ({ ...prev, zip: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Country</Label>
                <Input
                  placeholder="US"
                  value={address.country}
                  onChange={(e) => setAddress(prev => ({ ...prev, country: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Payment</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              You will be redirected to Stripe's secure payment page to complete your purchase.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-xl shadow-card p-5 sticky top-24">
            <h2 className="font-semibold text-foreground mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {cartItems.map((item, index) => {
                const imageUrl = item.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
                return (
                  <div key={`${item.id}-${index}`} className="flex gap-3 items-center">
                    <img
                      src={imageUrl}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{formatPriceUSD(item.price)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <Separator className="my-3" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPriceUSD(BigInt(Math.round(total)))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (18%)</span>
                <span>{formatPriceUSD(BigInt(Math.round(tax)))}</span>
              </div>
              <div className="flex justify-between text-success text-xs">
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
              onClick={handleCheckout}
              disabled={createCheckoutSession.isPending}
            >
              {createCheckoutSession.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Pay with Stripe
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
