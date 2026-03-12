import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { formatPrice, getProductImage } from "../data/sampleProducts";
import { useGetProduct } from "../hooks/useQueries";

export default function ProductDetailPage() {
  const { productId } = useParams({ from: "/shop/$productId" });
  const id = BigInt(productId);
  const { data: product, isLoading } = useGetProduct(id);
  const { addItem } = useCart();

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }
    addItem(product, selectedSize, quantity);
    toast.success(`${product.name} added to cart`);
  };

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 py-10"
        data-ocid="product.loading_state"
      >
        <Skeleton className="h-6 w-32 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="container mx-auto px-4 py-20 text-center"
        data-ocid="product.error_state"
      >
        <p className="text-muted-foreground">Product not found.</p>
        <Button asChild variant="ghost" className="mt-4">
          <Link to="/shop" search={{ category: undefined }}>
            Back to Shop
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link to="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link
          to="/shop"
          search={{ category: undefined }}
          data-ocid="product.link"
          className="hover:text-primary transition-colors"
        >
          Shop
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Image */}
        <div className="relative">
          <div className="aspect-square overflow-hidden rounded-xl border border-border bg-card">
            <img
              src={getProductImage(product)}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.featured && (
            <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
              Featured
            </Badge>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
              {product.category}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 ${
                  n <= 4 ? "fill-primary text-primary" : "text-muted-foreground"
                }`}
              />
            ))}
            <span className="text-sm text-muted-foreground ml-2">
              (4.0 &middot; 24 reviews)
            </span>
          </div>

          <p className="font-display text-3xl font-bold text-primary">
            {formatPrice(product.price)}
          </p>

          <p className="text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          {/* Size Selector */}
          <div className="space-y-2">
            <p className="text-sm font-medium">
              Size
              {selectedSize && (
                <span className="ml-2 text-primary font-semibold">
                  US {selectedSize}
                </span>
              )}
            </p>
            <Select value={selectedSize} onValueChange={setSelectedSize}>
              <SelectTrigger data-ocid="product.select" className="w-full">
                <SelectValue placeholder="Select a size" />
              </SelectTrigger>
              <SelectContent>
                {product.sizes.map((size) => (
                  <SelectItem key={size} value={size}>
                    US {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Quantity</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                data-ocid="product.secondary_button"
                className="h-9 w-9 rounded border border-border flex items-center justify-center hover:border-primary transition-colors"
              >
                &minus;
              </button>
              <span className="w-8 text-center font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                data-ocid="product.primary_button"
                className="h-9 w-9 rounded border border-border flex items-center justify-center hover:border-primary transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Stock info */}
          <p className="text-xs text-muted-foreground">
            {Number(product.stock) > 10
              ? "In stock — ships within 2 business days"
              : Number(product.stock) > 0
                ? `Only ${product.stock} left in stock`
                : "Currently out of stock"}
          </p>

          {/* Add to Cart */}
          <Button
            size="lg"
            className="w-full text-base"
            onClick={handleAddToCart}
            disabled={Number(product.stock) === 0}
            data-ocid="product.submit_button"
          >
            <ShoppingBag className="mr-2 h-5 w-5" />
            {Number(product.stock) === 0 ? "Out of Stock" : "Add to Cart"}
          </Button>

          {/* Back link */}
          <Button
            variant="ghost"
            asChild
            className="w-full"
            data-ocid="product.cancel_button"
          >
            <Link to="/shop" search={{ category: undefined }}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Shop
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
