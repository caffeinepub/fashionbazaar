import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

actor {
  // Authorization and Storage
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Types
  public type UserProfile = {
    name : Text;
    email : Text;
    role : Text;
  };

  public type Product = {
    id : Text;
    name : Text;
    description : Text;
    category : Text;
    price : Nat;
    stock : Nat;
    seller : Principal;
    images : [Storage.ExternalBlob];
    featured : Bool;
  };

  module Product {
    public func compareByPrice(a : Product, b : Product) : Order.Order {
      Nat.compare(a.price, b.price);
    };
  };

  public type Order = {
    id : Text;
    buyer : Principal;
    products : [Product];
    total : Nat;
    status : Text;
  };

  public type Cart = {
    items : [Product];
  };

  public type Wishlist = {
    items : [Product];
  };

  public type Review = {
    productId : Text;
    rating : Nat;
    comment : Text;
  };

  public type KYCSubmission = {
    seller : Principal;
    status : Text;
  };

  public type WithdrawalRequest = {
    seller : Principal;
    amount : Nat;
    status : Text;
  };

  public type Banner = {
    id : Text;
    image : Storage.ExternalBlob;
    link : Text;
  };

  public type Dispute = {
    orderId : Text;
    reason : Text;
    status : Text;
  };

  // Store Data
  let userProfiles = Map.empty<Principal, UserProfile>();
  let products = Map.empty<Text, Product>();
  let orders = Map.empty<Text, Order>();
  let carts = Map.empty<Principal, Cart>();
  let wishlists = Map.empty<Principal, Wishlist>();
  let reviews = Map.empty<Text, Review>();
  let kycSubmissions = Map.empty<Principal, KYCSubmission>();
  let withdrawalRequests = Map.empty<Principal, WithdrawalRequest>();
  let banners = Map.empty<Text, Banner>();
  let disputes = Map.empty<Text, Dispute>();

  // Stripe configuration persistent state
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // ── Required profile functions ───────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save their profile");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // ── Stripe Functions ────────────────────────────────────────────

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  // ── User / registration functions ───────────────────────────────

  public shared ({ caller }) func registerAsSeller() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register as sellers");
    };
    switch (AccessControl.getUserRole(accessControlState, caller)) {
      case (#admin) { Runtime.trap("Admins cannot become sellers") };
      case (_) {};
    };
    let kyc : KYCSubmission = {
      seller = caller;
      status = "pending";
    };
    kycSubmissions.add(caller, kyc);
  };

  public query ({ caller }) func getProfile() : async {
    principal : Principal;
    role : AccessControl.UserRole;
  } {
    {
      principal = caller;
      role = AccessControl.getUserRole(accessControlState, caller);
    };
  };

  // ── Seller functions ─────────────────────────────────────────

  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add products");
    };
    if (caller != product.seller) {
      Runtime.trap("Unauthorized: You can only add products for yourself");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func editProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can edit products");
    };
    switch (products.get(product.id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        if (caller != existing.seller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only edit your own products");
        };
      };
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete products");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        if (caller != existing.seller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only delete your own products");
        };
      };
    };
    products.remove(productId);
  };

  public shared ({ caller }) func updateInventory(productId : Text, stock : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update inventory");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (caller != product.seller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only update inventory for your own products");
        };
        let updatedProduct = {
          id = product.id;
          name = product.name;
          description = product.description;
          category = product.category;
          price = product.price;
          stock;
          seller = product.seller;
          images = product.images;
          featured = product.featured;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  public query ({ caller }) func listSellerOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list seller orders");
    };
    let result = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      for (product in order.products.vals()) {
        if (product.seller == caller) {
          result.add(order);
        };
      };
    };
    result.toArray();
  };

  public shared ({ caller }) func markOrderShipped(orderId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark orders as shipped");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        var isSeller = false;
        for (product in order.products.vals()) {
          if (product.seller == caller) {
            isSeller := true;
          };
        };
        if (not isSeller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You are not a seller for this order");
        };
        let updatedOrder = {
          id = order.id;
          buyer = order.buyer;
          products = order.products;
          total = order.total;
          status = "shipped";
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func submitWithdrawalRequest(amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit withdrawal requests");
    };
    let request : WithdrawalRequest = {
      seller = caller;
      amount;
      status = "pending";
    };
    withdrawalRequests.add(caller, request);
  };

  public query ({ caller }) func listWithdrawalRequests() : async [WithdrawalRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list withdrawal requests");
    };
    switch (withdrawalRequests.get(caller)) {
      case (null) { [] };
      case (?req) { [req] };
    };
  };

  // ── Admin functions ───────────────────────────────────────────

  public shared ({ caller }) func approveSeller(seller : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (kycSubmissions.get(seller)) {
      case (null) { Runtime.trap("KYC submission not found") };
      case (?kyc) {
        let updated : KYCSubmission = {
          seller = kyc.seller;
          status = "approved";
        };
        kycSubmissions.add(seller, updated);
      };
    };
  };

  public shared ({ caller }) func rejectSeller(seller : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (kycSubmissions.get(seller)) {
      case (null) { Runtime.trap("KYC submission not found") };
      case (?kyc) {
        let updated : KYCSubmission = {
          seller = kyc.seller;
          status = "rejected";
        };
        kycSubmissions.add(seller, updated);
      };
    };
  };

  public shared ({ caller }) func blockUser(user : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    userProfiles.remove(user);
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    let result = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      result.add(order);
    };
    result.toArray();
  };

  public shared ({ caller }) func approveWithdrawal(seller : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (withdrawalRequests.get(seller)) {
      case (null) { Runtime.trap("Withdrawal request not found") };
      case (?req) {
        let updated : WithdrawalRequest = {
          seller = req.seller;
          amount = req.amount;
          status = "approved";
        };
        withdrawalRequests.add(seller, updated);
      };
    };
  };

  public shared ({ caller }) func rejectWithdrawal(seller : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (withdrawalRequests.get(seller)) {
      case (null) { Runtime.trap("Withdrawal request not found") };
      case (?req) {
        let updated : WithdrawalRequest = {
          seller = req.seller;
          amount = req.amount;
          status = "rejected";
        };
        withdrawalRequests.add(seller, updated);
      };
    };
  };

  public shared ({ caller }) func handleDispute(orderId : Text, resolution : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (disputes.get(orderId)) {
      case (null) { Runtime.trap("Dispute not found") };
      case (?dispute) {
        let updated : Dispute = {
          orderId = dispute.orderId;
          reason = dispute.reason;
          status = resolution;
        };
        disputes.add(orderId, updated);
      };
    };
  };

  public shared ({ caller }) func approveRefund(orderId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updated : Order = {
          id = order.id;
          buyer = order.buyer;
          products = order.products;
          total = order.total;
          status = "refunded";
        };
        orders.add(orderId, updated);
      };
    };
  };

  public shared ({ caller }) func manageBanners(banner : Banner) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    banners.add(banner.id, banner);
  };

  public shared ({ caller }) func deleteBanner(bannerId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    banners.remove(bannerId);
  };

  // ── Buyer functions ──────────────────────────────────────────

  public shared ({ caller }) func addToCart(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        let cart = switch (carts.get(caller)) {
          case (null) {
            { items = [product] };
          };
          case (?existing) {
            { items = existing.items.concat([product]) };
          };
        };
        carts.add(caller, cart);
      };
    };
  };

  public shared ({ caller }) func removeFromCart(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };
    let cart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart not found") };
      case (?existing) { existing };
    };
    let filteredItems = cart.items.filter(
      func(item) {
        item.id != productId;
      }
    );
    carts.add(caller, { items = filteredItems });
  };

  public query ({ caller }) func getCart() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their cart");
    };
    switch (carts.get(caller)) {
      case (null) { [] };
      case (?cart) { cart.items };
    };
  };

  public shared ({ caller }) func addToWishlist(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to wishlist");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        let wishlist = switch (wishlists.get(caller)) {
          case (null) {
            { items = [product] };
          };
          case (?existing) {
            { items = existing.items.concat([product]) };
          };
        };
        wishlists.add(caller, wishlist);
      };
    };
  };

  public shared ({ caller }) func removeFromWishlist(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from wishlist");
    };
    let wishlist = switch (wishlists.get(caller)) {
      case (null) { Runtime.trap("Wishlist not found") };
      case (?existing) { existing };
    };
    let filteredItems = wishlist.items.filter(
      func(item) {
        item.id != productId;
      }
    );
    wishlists.add(caller, { items = filteredItems });
  };

  public query ({ caller }) func getWishlist() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their wishlist");
    };
    switch (wishlists.get(caller)) {
      case (null) { [] };
      case (?wishlist) { wishlist.items };
    };
  };

  public shared ({ caller }) func placeOrder(order : Order) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };
    if (caller != order.buyer) {
      Runtime.trap("Unauthorized: You can only place orders for yourself");
    };
    orders.add(order.id, order);
    carts.remove(caller);
  };

  public shared ({ caller }) func cancelOrder(orderId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel orders");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (caller != order.buyer and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only cancel your own orders");
        };
        let updatedOrder = {
          id = order.id;
          buyer = order.buyer;
          products = order.products;
          total = order.total;
          status = "cancelled";
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func requestReturn(orderId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can request returns");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (caller != order.buyer) {
          Runtime.trap("Unauthorized: You can only request returns for your own orders");
        };
        let updatedOrder = {
          id = order.id;
          buyer = order.buyer;
          products = order.products;
          total = order.total;
          status = "return_requested";
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func submitReview(review : Review) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit reviews");
    };
    reviews.add(review.productId, review);
  };

  public shared ({ caller }) func openDispute(orderId : Text, reason : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can open disputes");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (caller != order.buyer) {
          Runtime.trap("Unauthorized: You can only open disputes for your own orders");
        };
        let dispute : Dispute = {
          orderId;
          reason;
          status = "open";
        };
        disputes.add(orderId, dispute);
      };
    };
  };

  public query func searchProducts(category : Text, minPrice : Nat, maxPrice : Nat) : async [Product] {
    let result = List.empty<Product>();
    for ((_, product) in products.entries()) {
      let matchesCategory = category == "" or product.category == category;
      let matchesPrice = product.price >= minPrice and product.price <= maxPrice;
      if (matchesCategory and matchesPrice) {
        result.add(product);
      };
    };
    result.toArray();
  };

  public query func getProductDetails(productId : Text) : async ?Product {
    products.get(productId);
  };

  public query func getBanners() : async [Banner] {
    let result = List.empty<Banner>();
    for ((_, banner) in banners.entries()) {
      result.add(banner);
    };
    result.toArray();
  };
};
