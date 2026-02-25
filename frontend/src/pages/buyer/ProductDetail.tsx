import React, { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { Heart, ShoppingCart, Star, ChevronLeft, Package, Shield, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useGetProductDetails, useAddToCart, useAddToWishlist } from '../../hooks/useQueries';
import { formatPriceUSD } from '../../lib/utils';
import { toast } from 'sonner';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetail() {
  // Use strict: false to avoid route ID mismatch with nested layout routes
  const { productId } = useParams({ strict: false }) as { productId: string };
  const navigate = useNavigate();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading } = useGetProductDetails(productId);
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size before adding to cart');
      return;
    }
    addToCart.mutate(productId);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display font-bold text-2xl mb-2">Product Not Found</h2>
        <Button onClick={() => navigate({ to: '/buyer/home' })}>Back to Home</Button>
      </div>
    );
  }

  const images = product.images?.length > 0
    ? product.images.map(img => img.getDirectURL())
    : ['/assets/generated/category-women.dim_400x300.png'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 animate-fade-in">
      <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="mb-4 gap-2">
        <ChevronLeft className="h-4 w-4" />
        Back
      </Button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square rounded-xl overflow-hidden bg-secondary">
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/generated/category-women.dim_400x300.png';
              }}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-primary' : 'border-border'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div>
            <Badge variant="secondary" className="mb-2 capitalize">{product.category}</Badge>
            <h1 className="font-display font-bold text-2xl text-foreground">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center gap-1 bg-success/10 text-success px-2 py-0.5 rounded text-sm font-medium">
                <span>4.2</span>
                <Star className="h-3.5 w-3.5 fill-current" />
              </div>
              <span className="text-sm text-muted-foreground">128 ratings</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-display font-bold text-3xl text-foreground">
              {formatPriceUSD(product.price)}
            </span>
            <span className="text-sm text-muted-foreground line-through">
              {formatPriceUSD(product.price * BigInt(130) / BigInt(100))}
            </span>
            <Badge className="bg-success/10 text-success border-0">23% off</Badge>
          </div>

          <Separator />

          {/* Size Selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Select Size</h3>
              <button className="text-primary text-xs hover:underline">Size Guide</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border-2 transition-all ${
                    selectedSize === size
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:border-primary'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {!selectedSize && (
              <p className="text-xs text-muted-foreground mt-2">* Please select a size</p>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${Number(product.stock) > 0 ? 'bg-success' : 'bg-destructive'}`} />
            <span className="text-sm text-muted-foreground">
              {Number(product.stock) > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              size="lg"
              className="flex-1 gap-2"
              onClick={handleAddToCart}
              disabled={addToCart.isPending || Number(product.stock) === 0}
            >
              <ShoppingCart className="h-5 w-5" />
              {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={() => addToWishlist.mutate(productId)}
              disabled={addToWishlist.isPending}
            >
              <Heart className="h-5 w-5" />
              Wishlist
            </Button>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Shield, label: 'Secure Payment' },
              { icon: RotateCcw, label: '7-Day Return' },
              { icon: Package, label: 'Fast Delivery' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 p-3 bg-secondary rounded-lg text-center">
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
