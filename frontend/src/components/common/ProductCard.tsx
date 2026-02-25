import React from 'react';
import { Link } from '@tanstack/react-router';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Product } from '../../backend';
import { useAddToCart, useAddToWishlist } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';

interface ProductCardProps {
  product: Product;
  showActions?: boolean;
}

export default function ProductCard({ product, showActions = true }: ProductCardProps) {
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();

  const imageUrl = product.images?.[0]?.getDirectURL?.() || '/assets/generated/category-women.dim_400x300.png';

  return (
    <div className="product-card group">
      <Link to="/buyer/product/$productId" params={{ productId: product.id }}>
        <div className="relative overflow-hidden aspect-[3/4] bg-secondary">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
            }}
          />
          {product.featured && (
            <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground text-xs">
              Featured
            </Badge>
          )}
          {Number(product.stock) === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-semibold text-sm bg-black/60 px-3 py-1 rounded">Out of Stock</span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-3">
        <Link to="/buyer/product/$productId" params={{ productId: product.id }}>
          <h3 className="font-medium text-sm text-foreground line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mt-1">
          <div className="flex items-center gap-0.5 bg-success/10 text-success px-1.5 py-0.5 rounded text-xs font-medium">
            <span>4.2</span>
            <Star className="h-2.5 w-2.5 fill-current" />
          </div>
          <span className="text-xs text-muted-foreground">(128)</span>
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-foreground">{formatPriceUSD(product.price)}</span>
          <span className="text-xs text-muted-foreground capitalize">{product.category}</span>
        </div>

        {showActions && (
          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              className="flex-1 text-xs h-8"
              onClick={() => addToCart.mutate(product.id)}
              disabled={addToCart.isPending || Number(product.stock) === 0}
            >
              <ShoppingCart className="h-3 w-3 mr-1" />
              Add to Cart
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => addToWishlist.mutate(product.id)}
              disabled={addToWishlist.isPending}
            >
              <Heart className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
