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
export type Time = bigint;
export interface OrderItem {
    size: string;
    productId: bigint;
    productName: string;
    quantity: bigint;
    price: bigint;
}
export interface Order {
    id: bigint;
    status: string;
    buyerEmail: string;
    createdAt: Time;
    totalAmount: bigint;
    items: Array<OrderItem>;
    buyerName: string;
}
export interface Product {
    id: bigint;
    featured: boolean;
    imageBlob?: ExternalBlob;
    name: string;
    description: string;
    sizes: Array<string>;
    stock: bigint;
    imageUrl?: string;
    category: string;
    price: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(name: string, description: string, price: bigint, category: string, featured: boolean, stock: bigint, sizes: Array<string>, imageUrl: string | null, blob: ExternalBlob | null): Promise<bigint>;
    deleteProduct(productId: bigint): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<string>>;
    getOrder(orderId: bigint): Promise<Order | null>;
    getOrderByEmail(email: string): Promise<Array<Order>>;
    getProduct(productId: bigint): Promise<Product | null>;
    isCallerAdmin(): Promise<boolean>;
    listFeaturedProducts(): Promise<Array<Product>>;
    listOrders(): Promise<Array<Order>>;
    listProducts(): Promise<Array<Product>>;
    listProductsByCategory(category: string): Promise<Array<Product>>;
    placeOrder(buyerName: string, buyerEmail: string, items: Array<OrderItem>): Promise<bigint>;
    updateOrderStatus(orderId: bigint, status: string): Promise<void>;
    updateProduct(productId: bigint, name: string, description: string, price: bigint, category: string, featured: boolean, stock: bigint, sizes: Array<string>, imageUrl: string | null, blob: ExternalBlob | null): Promise<void>;
    updateStock(productId: bigint, quantity: bigint): Promise<void>;
}
