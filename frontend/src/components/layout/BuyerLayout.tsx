import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from '@tanstack/react-router';
import { ShoppingCart, Heart, User, Menu, X, ShoppingBag, Search, LogOut, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useGetCart, useGetWishlist, useGetCallerUserProfile } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import ProfileSetup from '../auth/ProfileSetup';

interface BuyerLayoutProps {
  children: React.ReactNode;
}

export default function BuyerLayout({ children }: BuyerLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: cart } = useGetCart();
  const { data: wishlist } = useGetWishlist();
  const { data: profile, isFetched, isLoading } = useGetCallerUserProfile();

  const cartCount = cart?.length ?? 0;
  const wishlistCount = wishlist?.length ?? 0;
  const showProfileSetup = !!identity && !isLoading && isFetched && profile === null;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to category browse with 'all' — search query is handled client-side
    navigate({ to: '/buyer/category/$categoryId', params: { categoryId: 'all' } });
  };

  const categories = [
    { label: "Women's", path: '/buyer/category/$categoryId' as const, params: { categoryId: 'women' } },
    { label: "Men's", path: '/buyer/category/$categoryId' as const, params: { categoryId: 'men' } },
    { label: 'Kids', path: '/buyer/category/$categoryId' as const, params: { categoryId: 'kids' } },
    { label: 'Footwear', path: '/buyer/category/$categoryId' as const, params: { categoryId: 'footwear' } },
    { label: 'Accessories', path: '/buyer/category/$categoryId' as const, params: { categoryId: 'accessories' } },
  ];

  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      <ProfileSetup open={showProfileSetup} onComplete={() => queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] })} />

      {/* Top Navigation */}
      <header className="bg-primary sticky top-0 z-50 shadow-nav">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 h-16">
            {/* Logo */}
            <Link to="/buyer/home" className="flex-shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-7 w-7 text-primary-foreground" />
                <span className="font-display font-bold text-xl text-primary-foreground hidden sm:block">
                  FashionBazaar
                </span>
              </div>
            </Link>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search for products, brands and more"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-md text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-foreground/30"
                />
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1 ml-auto">
              <Link to="/buyer/wishlist">
                <Button variant="ghost" size="icon" className="relative text-primary-foreground hover:bg-primary/80">
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground">
                      {wishlistCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              <Link to="/buyer/cart">
                <Button variant="ghost" size="icon" className="relative text-primary-foreground hover:bg-primary/80">
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground">
                      {cartCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary/80">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{profile?.name || 'My Account'}</p>
                    <p className="text-xs text-muted-foreground truncate">{profile?.email || ''}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/buyer/orders" className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/buyer/wishlist" className="flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      Wishlist
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-primary-foreground hover:bg-primary/80"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Category Nav */}
          <nav className="hidden md:flex items-center gap-6 pb-2">
            {categories.map((cat) => (
              <Link
                key={cat.params.categoryId}
                to={cat.path}
                params={cat.params}
                className={`text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors pb-1 border-b-2 ${
                  location.pathname.includes(cat.params.categoryId) ? 'border-primary-foreground' : 'border-transparent'
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-primary border-t border-primary/20 px-4 py-3 space-y-2">
            {categories.map((cat) => (
              <Link
                key={cat.params.categoryId}
                to={cat.path}
                params={cat.params}
                className="block text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground py-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background mt-8">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="h-6 w-6" />
                <span className="font-display font-bold text-lg">FashionBazaar</span>
              </div>
              <p className="text-sm text-background/60">Your one-stop fashion destination.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide">Shop</h4>
              <ul className="space-y-2 text-sm text-background/60">
                {categories.map((c) => (
                  <li key={c.params.categoryId}>
                    <Link to={c.path} params={c.params} className="hover:text-background">{c.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide">Account</h4>
              <ul className="space-y-2 text-sm text-background/60">
                <li><Link to="/buyer/orders" className="hover:text-background">My Orders</Link></li>
                <li><Link to="/buyer/wishlist" className="hover:text-background">Wishlist</Link></li>
                <li><Link to="/buyer/cart" className="hover:text-background">Cart</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide">Sell</h4>
              <ul className="space-y-2 text-sm text-background/60">
                <li><Link to="/seller/registration" className="hover:text-background">Become a Seller</Link></li>
                <li><Link to="/seller/dashboard" className="hover:text-background">Seller Dashboard</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-background/10 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-background/50">
            <p>© {new Date().getFullYear()} FashionBazaar. All rights reserved.</p>
            <p>
              Built with{' '}
              <span className="text-red-400">♥</span>{' '}
              using{' '}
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
        </div>
      </footer>
    </div>
  );
}
