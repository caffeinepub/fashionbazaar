import React from 'react';
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
} from '@tanstack/react-router';
import { Toaster } from '@/components/ui/sonner';

// Pages
import Landing from './pages/Landing';
import Home from './pages/buyer/Home';
import CategoryBrowse from './pages/buyer/CategoryBrowse';
import ProductDetail from './pages/buyer/ProductDetail';
import Cart from './pages/buyer/Cart';
import Checkout from './pages/buyer/Checkout';
import OrderHistory from './pages/buyer/OrderHistory';
import OrderTracking from './pages/buyer/OrderTracking';
import Wishlist from './pages/buyer/Wishlist';
import PaymentSuccess from './pages/buyer/PaymentSuccess';
import PaymentFailure from './pages/buyer/PaymentFailure';

import SellerRegistration from './pages/seller/SellerRegistration';
import SellerDashboard from './pages/seller/SellerDashboard';
import ProductManagement from './pages/seller/ProductManagement';
import OrderManagement from './pages/seller/OrderManagement';
import EarningsWithdrawals from './pages/seller/EarningsWithdrawals';

import AdminDashboard from './pages/admin/AdminDashboard';
import SellerManagement from './pages/admin/SellerManagement';
import UserManagement from './pages/admin/UserManagement';
import CategoryCommission from './pages/admin/CategoryCommission';
import BannerManagement from './pages/admin/BannerManagement';
import OrderOverview from './pages/admin/OrderOverview';
import DisputesRefunds from './pages/admin/DisputesRefunds';
import WithdrawalApprovals from './pages/admin/WithdrawalApprovals';

// Layouts
import BuyerLayout from './components/layout/BuyerLayout';
import SellerLayout from './components/layout/SellerLayout';
import AdminLayout from './components/layout/AdminLayout';

// Root route
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  ),
});

// Landing / auth routes
const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Landing,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccess,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailure,
});

// ─── Buyer layout route ───────────────────────────────────────────────────────

const buyerLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'buyer-layout',
  component: () => (
    <BuyerLayout>
      <Outlet />
    </BuyerLayout>
  ),
});

const buyerHomeRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/home',
  component: Home,
});

const buyerCategoryRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/category/$categoryId',
  component: CategoryBrowse,
});

const buyerProductRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/product/$productId',
  component: ProductDetail,
});

const buyerCartRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/cart',
  component: Cart,
});

const buyerCheckoutRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/checkout',
  component: Checkout,
});

const buyerOrdersRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/orders',
  component: OrderHistory,
});

const buyerOrderTrackingRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/order/$orderId',
  component: OrderTracking,
});

const buyerWishlistRoute = createRoute({
  getParentRoute: () => buyerLayoutRoute,
  path: '/buyer/wishlist',
  component: Wishlist,
});

// ─── Seller layout route ──────────────────────────────────────────────────────

const sellerLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'seller-layout',
  component: () => (
    <SellerLayout>
      <Outlet />
    </SellerLayout>
  ),
});

const sellerRegistrationRoute = createRoute({
  getParentRoute: () => sellerLayoutRoute,
  path: '/seller/registration',
  component: SellerRegistration,
});

const sellerDashboardRoute = createRoute({
  getParentRoute: () => sellerLayoutRoute,
  path: '/seller/dashboard',
  component: SellerDashboard,
});

const sellerProductsRoute = createRoute({
  getParentRoute: () => sellerLayoutRoute,
  path: '/seller/products',
  component: ProductManagement,
});

const sellerOrdersRoute = createRoute({
  getParentRoute: () => sellerLayoutRoute,
  path: '/seller/orders',
  component: OrderManagement,
});

const sellerEarningsRoute = createRoute({
  getParentRoute: () => sellerLayoutRoute,
  path: '/seller/earnings',
  component: EarningsWithdrawals,
});

// ─── Admin layout route ───────────────────────────────────────────────────────

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'admin-layout',
  component: () => (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  ),
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/dashboard',
  component: AdminDashboard,
});

const adminSellersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/sellers',
  component: SellerManagement,
});

const adminUsersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/users',
  component: UserManagement,
});

const adminCategoriesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/categories',
  component: CategoryCommission,
});

const adminBannersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/banners',
  component: BannerManagement,
});

const adminOrdersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/orders',
  component: OrderOverview,
});

const adminDisputesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/disputes',
  component: DisputesRefunds,
});

const adminWithdrawalsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/withdrawals',
  component: WithdrawalApprovals,
});

// ─── Router ───────────────────────────────────────────────────────────────────

const routeTree = rootRoute.addChildren([
  landingRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
  buyerLayoutRoute.addChildren([
    buyerHomeRoute,
    buyerCategoryRoute,
    buyerProductRoute,
    buyerCartRoute,
    buyerCheckoutRoute,
    buyerOrdersRoute,
    buyerOrderTrackingRoute,
    buyerWishlistRoute,
  ]),
  sellerLayoutRoute.addChildren([
    sellerRegistrationRoute,
    sellerDashboardRoute,
    sellerProductsRoute,
    sellerOrdersRoute,
    sellerEarningsRoute,
  ]),
  adminLayoutRoute.addChildren([
    adminDashboardRoute,
    adminSellersRoute,
    adminUsersRoute,
    adminCategoriesRoute,
    adminBannersRoute,
    adminOrdersRoute,
    adminDisputesRoute,
    adminWithdrawalsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
