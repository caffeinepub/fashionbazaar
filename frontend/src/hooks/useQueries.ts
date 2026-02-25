import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { UserProfile, Product, Order, Banner, WithdrawalRequest, Review, ShoppingItem, StripeConfiguration } from '../backend';
import { UserRole } from '../backend';
import { toast } from 'sonner';

// ─── Profile & Auth ───────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetCallerRole() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserRole>({
    queryKey: ['callerRole', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['callerRole'] });
      toast.success('Profile saved successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to save profile');
    },
  });
}

// ─── Products ─────────────────────────────────────────────────────────────────

export function useSearchProducts(category: string, minPrice: bigint, maxPrice: bigint, enabled = true) {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products', category, minPrice.toString(), maxPrice.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchProducts(category, minPrice, maxPrice);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function useGetProductDetails(productId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Product | null>({
    queryKey: ['product', productId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getProductDetails(productId);
    },
    enabled: !!actor && !isFetching && !!productId,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (product: Product) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addProduct(product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['sellerProducts'] });
      toast.success('Product added successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to add product');
    },
  });
}

export function useEditProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (product: Product) => {
      if (!actor) throw new Error('Actor not available');
      await actor.editProduct(product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['sellerProducts'] });
      toast.success('Product updated successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update product');
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteProduct(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['sellerProducts'] });
      toast.success('Product deleted successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete product');
    },
  });
}

export function useUpdateInventory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, stock }: { productId: string; stock: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateInventory(productId, stock);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Inventory updated!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update inventory');
    },
  });
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export function useGetCart() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Product[]>({
    queryKey: ['cart', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCart();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAddToCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addToCart(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Added to cart!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to add to cart');
    },
  });
}

export function useRemoveFromCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.removeFromCart(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Removed from cart');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to remove from cart');
    },
  });
}

// ─── Wishlist ─────────────────────────────────────────────────────────────────

export function useGetWishlist() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Product[]>({
    queryKey: ['wishlist', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWishlist();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAddToWishlist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addToWishlist(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Added to wishlist!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to add to wishlist');
    },
  });
}

export function useRemoveFromWishlist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.removeFromWishlist(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Removed from wishlist');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to remove from wishlist');
    },
  });
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: Order) => {
      if (!actor) throw new Error('Actor not available');
      await actor.placeOrder(order);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order placed successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to place order');
    },
  });
}

export function useGetAllOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['allOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListSellerOrders() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Order[]>({
    queryKey: ['sellerOrders', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listSellerOrders();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useMarkOrderShipped() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.markOrderShipped(orderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sellerOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('Order marked as shipped!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to mark order as shipped');
    },
  });
}

export function useRequestReturn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.requestReturn(orderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyerOrders'] });
      toast.success('Return request submitted!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit return request');
    },
  });
}

export function useCancelOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.cancelOrder(orderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyerOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('Order cancelled');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to cancel order');
    },
  });
}

// ─── Reviews ──────────────────────────────────────────────────────────────────

export function useSubmitReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (review: Review) => {
      if (!actor) throw new Error('Actor not available');
      await actor.submitReview(review);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Review submitted!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit review');
    },
  });
}

// ─── Seller Registration ──────────────────────────────────────────────────────

export function useRegisterAsSeller() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      await actor.registerAsSeller();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['callerRole'] });
      toast.success('Seller registration submitted! Awaiting approval.');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to register as seller');
    },
  });
}

// ─── Withdrawals ──────────────────────────────────────────────────────────────

export function useListWithdrawalRequests() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<WithdrawalRequest[]>({
    queryKey: ['withdrawalRequests', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listWithdrawalRequests();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useSubmitWithdrawalRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: bigint) => {
      if (!actor) throw new Error('Actor not available');
      await actor.submitWithdrawalRequest(amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
      toast.success('Withdrawal request submitted!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit withdrawal request');
    },
  });
}

// ─── Banners ──────────────────────────────────────────────────────────────────

export function useGetBanners() {
  const { actor, isFetching } = useActor();

  return useQuery<Banner[]>({
    queryKey: ['banners'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBanners();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useManageBanners() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (banner: Banner) => {
      if (!actor) throw new Error('Actor not available');
      await actor.manageBanners(banner);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner saved!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to save banner');
    },
  });
}

export function useDeleteBanner() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bannerId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteBanner(bannerId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner deleted!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete banner');
    },
  });
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function useApproveSeller() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (seller: import('@dfinity/principal').Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.approveSeller(seller);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('Seller approved!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to approve seller');
    },
  });
}

export function useRejectSeller() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (seller: import('@dfinity/principal').Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.rejectSeller(seller);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('Seller rejected');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to reject seller');
    },
  });
}

export function useBlockUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: import('@dfinity/principal').Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.blockUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('User blocked');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to block user');
    },
  });
}

export function useApproveWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (seller: import('@dfinity/principal').Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.approveWithdrawal(seller);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
      toast.success('Withdrawal approved!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to approve withdrawal');
    },
  });
}

export function useRejectWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (seller: import('@dfinity/principal').Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.rejectWithdrawal(seller);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
      toast.success('Withdrawal rejected');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to reject withdrawal');
    },
  });
}

export function useHandleDispute() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, resolution }: { orderId: string; resolution: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.handleDispute(orderId, resolution);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('Dispute resolved!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to handle dispute');
    },
  });
}

export function useApproveRefund() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.approveRefund(orderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      toast.success('Refund approved!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to approve refund');
    },
  });
}

export function useOpenDispute() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.openDispute(orderId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyerOrders'] });
      toast.success('Dispute opened!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to open dispute');
    },
  });
}

// ─── Stripe ───────────────────────────────────────────────────────────────────

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: StripeConfiguration) => {
      if (!actor) throw new Error('Actor not available');
      await actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
      toast.success('Stripe configured successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to configure Stripe');
    },
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (items: ShoppingItem[]) => {
      if (!actor) throw new Error('Actor not available');
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/payment-success`;
      const cancelUrl = `${baseUrl}/payment-failure`;
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      const session = JSON.parse(result) as { id: string; url: string };
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }
      return session;
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to create checkout session');
    },
  });
}
