import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Product {
    id: string;
    featured: boolean;
    name: string;
    description: string;
    seller: Principal;
    stock: bigint;
    category: string;
    price: bigint;
    images: Array<ExternalBlob>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Order {
    id: string;
    status: string;
    total: bigint;
    buyer: Principal;
    products: Array<Product>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Banner {
    id: string;
    link: string;
    image: ExternalBlob;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface WithdrawalRequest {
    status: string;
    seller: Principal;
    amount: bigint;
}
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    name: string;
    role: string;
    email: string;
}
export interface Review {
    productId: string;
    comment: string;
    rating: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<void>;
    addToCart(productId: string): Promise<void>;
    addToWishlist(productId: string): Promise<void>;
    approveRefund(orderId: string): Promise<void>;
    approveSeller(seller: Principal): Promise<void>;
    approveWithdrawal(seller: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    blockUser(user: Principal): Promise<void>;
    cancelOrder(orderId: string): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteBanner(bannerId: string): Promise<void>;
    deleteProduct(productId: string): Promise<void>;
    editProduct(product: Product): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getBanners(): Promise<Array<Banner>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<Product>>;
    getProductDetails(productId: string): Promise<Product | null>;
    getProfile(): Promise<{
        principal: Principal;
        role: UserRole;
    }>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWishlist(): Promise<Array<Product>>;
    handleDispute(orderId: string, resolution: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listSellerOrders(): Promise<Array<Order>>;
    listWithdrawalRequests(): Promise<Array<WithdrawalRequest>>;
    manageBanners(banner: Banner): Promise<void>;
    markOrderShipped(orderId: string): Promise<void>;
    openDispute(orderId: string, reason: string): Promise<void>;
    placeOrder(order: Order): Promise<void>;
    registerAsSeller(): Promise<void>;
    rejectSeller(seller: Principal): Promise<void>;
    rejectWithdrawal(seller: Principal): Promise<void>;
    removeFromCart(productId: string): Promise<void>;
    removeFromWishlist(productId: string): Promise<void>;
    requestReturn(orderId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(category: string, minPrice: bigint, maxPrice: bigint): Promise<Array<Product>>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    submitReview(review: Review): Promise<void>;
    submitWithdrawalRequest(amount: bigint): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateInventory(productId: string, stock: bigint): Promise<void>;
}
