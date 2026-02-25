import React from 'react';
import { Link } from '@tanstack/react-router';
import { Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetWishlist, useRemoveFromWishlist, useAddToCart } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';

export default function Wishlist() {
  const { data: wishlistItems, isLoading } = useGetWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="font-display font-bold text-2xl mb-6">My Wishlist</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="product-card">
              <Skeleton className="aspect-[3/4] w-full" />
              <div className="p-3 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!wishlistItems || wishlistItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Heart className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
        <h2 className="font-display font-bold text-2xl mb-3">Your wishlist is empty</h2>
        <p className="text-muted-foreground mb-8">Save items you love to your wishlist!</p>
        <Button asChild size="lg">
          <Link to="/buyer/home">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="font-display font-bold text-2xl mb-6">
        My Wishlist <span className="text-muted-foreground font-normal text-lg">({wishlistItems.length} items)</span>
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {wishlistItems.map((item, index) => {
          const imageUrl = item.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';
          return (
            <div key={`${item.id}-${index}`} className="product-card group">
              <div className="relative">
                <Link to="/buyer/product/$productId" params={{ productId: item.id }}>
                  <div className="aspect-[3/4] overflow-hidden bg-secondary">
                    <img
                      src={imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
                      }}
                    />
                  </div>
                </Link>
                <button
                  onClick={() => removeFromWishlist.mutate(item.id)}
                  disabled={removeFromWishlist.isPending}
                  className="absolute top-2 right-2 w-8 h-8 bg-card rounded-full flex items-center justify-center shadow-sm hover:bg-destructive hover:text-destructive-foreground transition-colors"
                >
                  <Heart className="h-4 w-4 fill-current text-destructive" />
                </button>
              </div>
              <div className="p-3">
                <Link to="/buyer/product/$productId" params={{ productId: item.id }}>
                  <h3 className="font-medium text-sm text-foreground line-clamp-2 hover:text-primary transition-colors">
                    {item.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-foreground text-sm">{formatPriceUSD(item.price)}</span>
                  <span className={`text-xs ${Number(item.stock) > 0 ? 'text-success' : 'text-destructive'}`}>
                    {Number(item.stock) > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
                <Button
                  size="sm"
                  className="w-full mt-2 text-xs h-8 gap-1"
                  onClick={() => addToCart.mutate(item.id)}
                  disabled={addToCart.isPending || Number(item.stock) === 0}
                >
                  <ShoppingCart className="h-3 w-3" />
                  Add to Cart
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
