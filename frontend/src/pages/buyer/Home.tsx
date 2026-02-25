import React from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronRight, TrendingUp, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchProducts, useGetBanners } from '../../hooks/useQueries';
import ProductCard from '../../components/common/ProductCard';

const categories = [
  { name: "Women's", slug: 'women', image: '/assets/generated/category-women.dim_400x300.png' },
  { name: "Men's", slug: 'men', image: '/assets/generated/category-men.dim_400x300.png' },
  { name: 'Kids', slug: 'kids', image: '/assets/generated/category-kids.dim_400x300.png' },
  { name: 'Footwear', slug: 'footwear', image: '/assets/generated/category-footwear.dim_400x300.png' },
  { name: 'Accessories', slug: 'accessories', image: '/assets/generated/category-accessories.dim_400x300.png' },
];

export default function Home() {
  const { data: products, isLoading } = useSearchProducts('', BigInt(0), BigInt(999999999));
  const { data: banners } = useGetBanners();

  const featuredProducts = products?.filter(p => p.featured) || [];
  const allProducts = products || [];

  return (
    <div className="animate-fade-in">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-primary">
        {banners && banners.length > 0 ? (
          <div className="relative h-64 md:h-80">
            <img
              src={banners[0].image.getDirectURL()}
              alt="Banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-transparent flex items-center">
              <div className="max-w-7xl mx-auto px-4 w-full">
                <h2 className="font-display font-bold text-3xl md:text-4xl text-primary-foreground mb-3">
                  New Season Arrivals
                </h2>
                <p className="text-primary-foreground/80 mb-4">Discover the latest trends</p>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                  Shop Now <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative h-64 md:h-80">
            <img
              src="/assets/generated/hero-banner.dim_1400x500.png"
              alt="Fashion Marketplace"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-transparent flex items-center">
              <div className="max-w-7xl mx-auto px-4 w-full">
                <h2 className="font-display font-bold text-3xl md:text-4xl text-primary-foreground mb-3">
                  New Season Arrivals
                </h2>
                <p className="text-primary-foreground/80 mb-4">Discover the latest trends in fashion</p>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                  Shop Now <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-card rounded-xl shadow-card p-6">
          <h2 className="font-display font-bold text-xl text-foreground mb-5">Shop by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to="/buyer/category/$categoryId"
                params={{ categoryId: cat.slug }}
                className="group flex flex-col items-center gap-2"
              >
                <div className="relative w-full aspect-square rounded-full overflow-hidden border-2 border-border group-hover:border-primary transition-colors">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors text-center">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      {(featuredProducts.length > 0 || isLoading) && (
        <div className="max-w-7xl mx-auto px-4 pb-8">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent" />
              <h2 className="font-display font-bold text-xl text-foreground">Featured Products</h2>
            </div>
            {/* Use a valid parameterized route instead of /buyer/category/all */}
            <Link
              to="/buyer/category/$categoryId"
              params={{ categoryId: 'all' }}
              className="text-primary text-sm font-medium flex items-center gap-1 hover:underline"
            >
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="product-card">
                    <Skeleton className="aspect-[3/4] w-full" />
                    <div className="p-3 space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                ))
              : featuredProducts.slice(0, 10).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))
            }
          </div>
        </div>
      )}

      {/* All Products */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="font-display font-bold text-xl text-foreground">All Products</h2>
          </div>
          <Link
            to="/buyer/category/$categoryId"
            params={{ categoryId: 'all' }}
            className="text-primary text-sm font-medium flex items-center gap-1 hover:underline"
          >
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="product-card">
                <Skeleton className="aspect-[3/4] w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : allProducts.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-xl">
            <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">No products yet</h3>
            <p className="text-muted-foreground text-sm">Check back soon for new arrivals!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {allProducts.slice(0, 20).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
