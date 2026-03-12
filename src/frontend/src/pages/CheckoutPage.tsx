import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { formatPrice, getProductImage } from "../data/sampleProducts";
import { usePlaceOrder } from "../hooks/useQueries";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const { mutateAsync: placeOrder, isPending } = usePlaceOrder();

  const [form, setForm] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const validate = () => {
    const errs: { name?: string; email?: string } = {};
    if (!form.name.trim()) errs.name = "Full name is required";
    if (!form.email.trim()) errs.email = "Email address is required";
    else if (!/^[^@]+@[^@]+\.[^@]+$/.test(form.email))
      errs.email = "Enter a valid email";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    try {
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        size: item.selectedSize,
        quantity: BigInt(item.quantity),
        price: item.product.price,
      }));
      const orderId = await placeOrder({
        buyerName: form.name,
        buyerEmail: form.email,
        items: orderItems,
      });
      clearCart();
      navigate({
        to: "/order/$orderId",
        params: { orderId: orderId.toString() },
      });
    } catch {
      toast.error("Failed to place order. Please try again.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">Your cart is empty.</p>
        <Button asChild>
          <Link to="/shop" search={{ category: undefined }}>
            Browse Shoes
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <Button
        variant="ghost"
        asChild
        className="mb-6 -ml-2"
        data-ocid="checkout.cancel_button"
      >
        <Link to="/shop" search={{ category: undefined }}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Continue Shopping
        </Link>
      </Button>

      <h1 className="font-display text-4xl font-semibold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">
              Your Details
            </p>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="James Whitfield"
                  value={form.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }));
                    setErrors((err) => ({ ...err, name: undefined }));
                  }}
                  autoComplete="name"
                  data-ocid="checkout.input"
                />
                {errors.name && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="checkout.error_state"
                  >
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="james@example.com"
                  value={form.email}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, email: e.target.value }));
                    setErrors((err) => ({ ...err, email: undefined }));
                  }}
                  autoComplete="email"
                  data-ocid="checkout.input"
                />
                {errors.email && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="checkout.error_state"
                  >
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isPending}
            data-ocid="checkout.submit_button"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Placing Order...
              </>
            ) : (
              `Place Order · ${formatPrice(subtotal)}`
            )}
          </Button>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">
            Order Summary
          </p>
          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            {items.map((item, idx) => (
              <div
                key={`${item.product.id}-${item.selectedSize}`}
                data-ocid={`checkout.item.${idx + 1}`}
                className="flex gap-3"
              >
                <img
                  src={getProductImage(item.product)}
                  alt={item.product.name}
                  className="w-14 h-14 object-cover rounded border border-border flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Size: {item.selectedSize} · Qty: {item.quantity}
                  </p>
                  <p className="text-sm text-primary font-semibold mt-0.5">
                    {formatPrice(item.product.price * BigInt(item.quantity))}
                  </p>
                </div>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-green-400">Free</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span className="text-primary font-display text-lg">
                {formatPrice(subtotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
