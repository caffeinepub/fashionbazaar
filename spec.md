# Specification

## Summary
**Goal:** Build FashionBazaar, a full-stack multi-vendor fashion marketplace on the Internet Computer with Motoko backend, three role-based frontend panels (buyer, seller, admin), Internet Identity authentication, and Stripe payments — inspired by Flipkart's blue & white UI.

**Planned changes:**

### Backend (single Motoko actor in backend/main.mo)
- Define stable data models for users (buyer/seller/admin roles), products (category, sizes, images, price, stock, seller ref, featured flag), orders (line items, status, commission tracking), cart, wishlist, reviews/ratings, seller KYC submissions, withdrawal requests, categories, banners, and dispute/refund records
- Internet Identity-based registration: buyer (name, contact) and seller (KYC: business name, ID doc, address); admin identified by pre-configured principal
- Buyer functions: searchProducts (filters: category, price range, rating, brand), getProductDetails, cart CRUD, wishlist CRUD, placeOrder (with Stripe payment intent reference), cancelOrder, requestReturn (within 7 days of delivery), submitReview (verified purchase only), getOrderHistory
- Seller functions: addProduct, editProduct, deleteProduct (own only), updateInventory, listSellerOrders, markOrderShipped, getSellerEarnings (revenue minus commission), submitWithdrawalRequest, listWithdrawalRequests
- Admin functions: approveSeller, rejectSeller, blockUser, blockSeller, setCategoryCommission (10–20% per category), manageCategories, manageBanners, getAllOrders, approveWithdrawal, rejectWithdrawal, handleDispute, approveRefund
- Order status transitions enforced: pending → confirmed → shipped → delivered → returned
- Commission calculated per order based on per-category commission rates

### Frontend — Shared
- Internet Identity login/logout; post-login role detection with redirect to appropriate panel
- New user role-selection screen (register as buyer or seller)
- All panel pages gated behind authentication
- Persistent sticky top nav bar with search, cart icon, wishlist icon, and user menu
- Blue & white Flipkart-inspired theme (primary: deep blue ~#2874F0), mobile-responsive, card layouts with hover animations, clear typography hierarchy
- Static assets served from frontend/public/assets/generated (hero banner, category images, logo)

### Frontend — Buyer Panel
- Home page: banner carousel (generated images), featured products, category tiles
- Category Browse: product grid with sidebar filters (price range, rating, brand, size — multi-select, live results)
- Product Detail: image gallery, description, size selector (required before add-to-cart), seller info, reviews & ratings
- Cart page
- Checkout page with Stripe integration
- Order History page
- Order Tracking detail page with visual step indicator
- Wishlist page
- Return Request flow (available for delivered orders within 7 days)

### Frontend — Seller Panel
- Seller Registration & KYC form with pending approval state
- Seller Dashboard: summary cards (total sales, commission paid, pending orders, current balance)
- Product Management: table with add/edit/delete, image upload, size chart input, stock levels
- Order Management: list with status update (mark as shipped)
- Earnings & Withdrawals: earnings breakdown, submit withdrawal request, withdrawal history

### Frontend — Admin Panel
- Admin Dashboard: platform-wide stats (total orders, revenue, commission earned, active sellers, active buyers)
- Seller Management: list with approve/reject/block, KYC document view
- User Management: list with block/unblock
- Category & Commission Management: CRUD categories, set commission % per category
- Banner Management: upload/delete promotional banners
- Order Overview: all orders filterable by status/seller
- Disputes & Refunds: list with linked order details and resolution actions
- Withdrawal Approvals: list of pending withdrawals with approve/reject

**User-visible outcome:** Users can visit FashionBazaar, log in with Internet Identity, register as a buyer or seller (or access the admin panel), browse and purchase fashion products with Stripe checkout, manage their cart/wishlist/orders, while sellers manage their product catalog and earnings, and the admin oversees the entire platform.
