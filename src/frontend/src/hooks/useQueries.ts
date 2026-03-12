import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalBlob, type Order, type Product } from "../backend";
import { SAMPLE_PRODUCTS } from "../data/sampleProducts";
import { useActor } from "./useActor";

export function useListProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return SAMPLE_PRODUCTS;
      const result = await actor.listProducts();
      return result.length > 0 ? result : SAMPLE_PRODUCTS;
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useListFeaturedProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["featured-products"],
    queryFn: async () => {
      if (!actor) return SAMPLE_PRODUCTS.filter((p) => p.featured);
      const result = await actor.listFeaturedProducts();
      return result.length > 0
        ? result
        : SAMPLE_PRODUCTS.filter((p) => p.featured);
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useGetProduct(productId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Product | null>({
    queryKey: ["product", productId?.toString()],
    queryFn: async () => {
      if (productId === null) return null;
      if (!actor)
        return SAMPLE_PRODUCTS.find((p) => p.id === productId) ?? null;
      const result = await actor.getProduct(productId);
      return result ?? SAMPLE_PRODUCTS.find((p) => p.id === productId) ?? null;
    },
    enabled: !isFetching && productId !== null,
    staleTime: 30_000,
  });
}

export function useListOrders() {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listOrders();
    },
    enabled: !isFetching,
    staleTime: 10_000,
  });
}

export function useGetOrder(orderId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Order | null>({
    queryKey: ["order", orderId?.toString()],
    queryFn: async () => {
      if (!actor || orderId === null) return null;
      return actor.getOrder(orderId);
    },
    enabled: !isFetching && orderId !== null,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["is-admin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !isFetching,
    staleTime: 60_000,
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      buyerName,
      buyerEmail,
      items,
    }: {
      buyerName: string;
      buyerEmail: string;
      items: Array<{
        size: string;
        productId: bigint;
        productName: string;
        quantity: bigint;
        price: bigint;
      }>;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.placeOrder(buyerName, buyerEmail, items);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useCreateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      price: bigint;
      category: string;
      featured: boolean;
      stock: bigint;
      sizes: string[];
      imageUrl: string | null;
      imageFile: File | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      let blob: ExternalBlob | null = null;
      if (data.imageFile) {
        const bytes = new Uint8Array(await data.imageFile.arrayBuffer());
        blob = ExternalBlob.fromBytes(bytes);
      }
      return actor.createProduct(
        data.name,
        data.description,
        data.price,
        data.category,
        data.featured,
        data.stock,
        data.sizes,
        data.imageUrl,
        blob,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["featured-products"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      productId: bigint;
      name: string;
      description: string;
      price: bigint;
      category: string;
      featured: boolean;
      stock: bigint;
      sizes: string[];
      imageUrl: string | null;
      imageFile: File | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      let blob: ExternalBlob | null = null;
      if (data.imageFile) {
        const bytes = new Uint8Array(await data.imageFile.arrayBuffer());
        blob = ExternalBlob.fromBytes(bytes);
      }
      return actor.updateProduct(
        data.productId,
        data.name,
        data.description,
        data.price,
        data.category,
        data.featured,
        data.stock,
        data.sizes,
        data.imageUrl,
        blob,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["featured-products"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProduct(productId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["featured-products"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: { orderId: bigint; status: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateOrderStatus(orderId, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
