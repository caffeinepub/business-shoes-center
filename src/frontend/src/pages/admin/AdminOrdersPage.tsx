import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "../../data/sampleProducts";
import { useListOrders, useUpdateOrderStatus } from "../../hooks/useQueries";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  confirmed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  shipped: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  delivered: "bg-green-500/20 text-green-400 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
};

export default function AdminOrdersPage() {
  const { data: orders, isLoading } = useListOrders();
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (orderId: bigint, status: string) => {
    try {
      await updateStatus.mutateAsync({ orderId, status });
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update order status");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {orders?.length ?? 0} orders total
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="orders.loading_state">
          {["o1", "o2", "o3"].map((k) => (
            <Skeleton key={k} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="orders.empty_state"
        >
          <p>No orders yet.</p>
        </div>
      ) : (
        <div className="space-y-3" data-ocid="orders.list">
          {orders.map((order, idx) => (
            <div
              key={order.id.toString()}
              data-ocid={`orders.item.${idx + 1}`}
              className="rounded-lg border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">Order #{order.id.toString()}</p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                        STATUS_COLORS[order.status] ??
                        "bg-muted text-muted-foreground"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.buyerName} &middot; {order.buyerEmail}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(
                      Number(order.createdAt) / 1_000_000,
                    ).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-display font-semibold text-primary">
                    {formatPrice(order.totalAmount)}
                  </p>
                  <div className="flex items-center gap-2">
                    <Select
                      value={order.status}
                      onValueChange={(v) => handleStatusChange(order.id, v)}
                    >
                      <SelectTrigger
                        className="w-36 text-xs h-8"
                        data-ocid={`orders.select.${idx + 1}`}
                        disabled={updateStatus.isPending}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs">
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {updateStatus.isPending && (
                      <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <Badge
                      key={`${item.productName}-${item.size}`}
                      variant="secondary"
                      className="text-xs font-normal"
                    >
                      {item.productName} &times;{item.quantity.toString()} (Size{" "}
                      {item.size})
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
