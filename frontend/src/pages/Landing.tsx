import React from 'react';
import { ShoppingBag, Star, Shield, Truck, RotateCcw, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useNavigate } from '@tanstack/react-router';
import { useGetCallerUserProfile, useGetCallerRole } from '../hooks/useQueries';
import { UserRole } from '../backend';
import { useEffect } from 'react';

const categories = [
  { name: "Women's Fashion", image: '/assets/generated/category-women.dim_400x300.png', path: '/buyer/category/women' },
  { name: "Men's Fashion", image: '/assets/generated/category-men.dim_400x300.png', path: '/buyer/category/men' },
  { name: 'Kids Wear', image: '/assets/generated/category-kids.dim_400x300.png', path: '/buyer/category/kids' },
  { name: 'Footwear', image: '/assets/generated/category-footwear.dim_400x300.png', path: '/buyer/category/footwear' },
  { name: 'Accessories', image: '/assets/generated/category-accessories.dim_400x300.png', path: '/buyer/category/accessories' },
];

const features = [
  { icon: Truck, title: 'Fast Delivery', desc: 'Get your orders delivered quickly' },
  { icon: Shield, title: 'Secure Payments', desc: 'Your payments are always safe' },
  { icon: RotateCcw, title: '7-Day Returns', desc: 'Easy returns within 7 days' },
  { icon: Star, title: 'Top Brands', desc: 'Curated selection of quality brands' },
];

export default function Landing() {
  const { login, isLoggingIn, identity, isInitializing } = useInternetIdentity();
  const navigate = useNavigate();
  const { data: profile, isFetched, isLoading } = useGetCallerUserProfile();
  const { data: role } = useGetCallerRole();

  useEffect(() => {
    if (!identity || isLoading || !isFetched) return;

    if (profile === null) {
      // New user - will be handled by ProfileSetup in BuyerLayout
      navigate({ to: '/buyer/home' });
      return;
    }

    if (role === UserRole.admin) {
      navigate({ to: '/admin/dashboard' });
    } else if (profile?.role === 'seller') {
      navigate({ to: '/seller/dashboard' });
    } else {
      navigate({ to: '/buyer/home' });
    }
  }, [identity, profile, role, isFetched, isLoading, navigate]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <ShoppingBag className="h-10 w-10 text-primary animate-pulse" />
          <p className="text-muted-foreground">Loading FashionBazaar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-primary-foreground">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="h-8 w-8" />
                <span className="font-display font-bold text-2xl">FashionBazaar</span>
              </div>
              <h1 className="font-display font-bold text-4xl md:text-5xl leading-tight mb-4">
                India's Largest Fashion Marketplace
              </h1>
              <p className="text-primary-foreground/80 text-lg mb-8">
                Discover thousands of fashion products from verified sellers. Shop the latest trends in Women's, Men's, Kids, Footwear & Accessories.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold text-base px-8"
                  onClick={login}
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? 'Connecting...' : 'Start Shopping'}
                  <ChevronRight className="h-5 w-5 ml-1" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 font-semibold text-base"
                  onClick={login}
                  disabled={isLoggingIn}
                >
                  Sell on FashionBazaar
                </Button>
              </div>
              <p className="text-primary-foreground/60 text-sm mt-4">
                Secure login with Internet Identity — no password needed
              </p>
            </div>
            <div className="hidden md:block">
              <img
                src="/assets/generated/hero-banner.dim_1400x500.png"
                alt="Fashion Marketplace"
                className="rounded-2xl shadow-2xl w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="font-display font-bold text-2xl text-foreground mb-8 text-center">
          Shop by Category
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={login}
              className="group relative rounded-xl overflow-hidden aspect-[4/3] shadow-card hover:shadow-card-hover transition-all duration-200 hover:-translate-y-1"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <span className="absolute bottom-2 left-0 right-0 text-center text-white text-sm font-semibold px-2">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-secondary py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex flex-col items-center text-center gap-3 p-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{f.title}</h3>
                    <p className="text-muted-foreground text-xs mt-1">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="font-display font-bold text-3xl text-foreground mb-4">
          Ready to start shopping?
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Join thousands of shoppers and sellers on FashionBazaar. Login securely with Internet Identity.
        </p>
        <Button
          size="lg"
          onClick={login}
          disabled={isLoggingIn}
          className="px-10 font-semibold text-base"
        >
          {isLoggingIn ? 'Connecting...' : 'Login to Shop'}
        </Button>
      </div>

      {/* Footer */}
      <footer className="bg-foreground text-background py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-background/50">
          <p>© {new Date().getFullYear()} FashionBazaar. All rights reserved.</p>
          <p>
            Built with <span className="text-red-400">♥</span> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'fashionbazaar')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
