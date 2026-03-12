import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowRight, CheckCircle, Package } from "lucide-react";
import { formatPrice } from "../data/sampleProducts";
import { useGetOrder } from "../hooks/useQueries";

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ from: "/order/$orderId" });
  const { data: order, isLoading } = useGetOrder(BigInt(orderId));

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      {/* Success Icon */}
      <div className="text-center mb-10" data-ocid="confirmation.section">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
          <CheckCircle className="h-10 w-10 text-primary" />
        </div>
        <h1 className="font-display text-4xl font-semibold mb-3">
          Order Confirmed!
        </h1>
        <p className="text-muted-foreground">
          Thank you for your purchase. Your order has been received and is being
          prepared.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border text-sm">
          <Package className="h-4 w-4 text-primary" />
          <span className="text-muted-foreground">Order ID:</span>
          <span className="font-mono font-semibold text-primary">
            #{orderId}
          </span>
        </div>
      </div>

      {/* Order Details */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="confirmation.loading_state">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : order ? (
        <div
          className="rounded-xl border border-border bg-card p-6 space-y-4"
          data-ocid="confirmation.card"
        >
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                Customer
              </p>
              <p className="font-medium">{order.buyerName}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                Email
              </p>
              <p className="font-medium">{order.buyerEmail}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                Status
              </p>
              <span className="inline-flex items-center gap-1 text-green-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                {order.status}
              </span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                Date
              </p>
              <p className="font-medium">
                {new Date(
                  Number(order.createdAt) / 1_000_000,
                ).toLocaleDateString()}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Items
            </p>
            {order.items.map((item, pos) => (
              <div
                key={`${item.productName}-${item.size}`}
                data-ocid={`confirmation.item.${pos + 1}`}
                className="flex justify-between items-start"
              >
                <div>
                  <p className="text-sm font-medium">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">
                    Size: {item.size} &middot; Qty: {item.quantity.toString()}
                  </p>
                </div>
                <p className="text-sm font-semibold text-primary">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-primary font-display text-xl">
              {formatPrice(order.totalAmount)}
            </span>
          </div>
        </div>
      ) : (
        <div
          className="rounded-xl border border-border bg-card p-6 text-center text-muted-foreground"
          data-ocid="confirmation.panel"
        >
          <p>Order details will appear here once confirmed.</p>
          <p className="text-sm mt-1">
            Order #{orderId} has been placed successfully.
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <Button
          asChild
          className="flex-1"
          data-ocid="confirmation.primary_button"
        >
          <Link to="/shop" search={{ category: undefined }}>
            Continue Shopping <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <Button
          variant="outline"
          asChild
          className="flex-1"
          data-ocid="confirmation.secondary_button"
        >
          <Link to="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}
