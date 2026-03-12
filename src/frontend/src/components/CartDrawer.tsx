import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatPrice, getProductImage } from "../data/sampleProducts";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, subtotal, totalItems } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    onClose();
    navigate({ to: "/checkout" });
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col p-0"
        data-ocid="cart.sheet"
      >
        <SheetHeader className="px-6 py-4 border-b border-border">
          <SheetTitle className="font-display text-lg flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            Your Cart
            {totalItems > 0 && (
              <span className="ml-auto text-sm font-sans font-normal text-muted-foreground">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div
            className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-12"
            data-ocid="cart.empty_state"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <ShoppingBag className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm text-center">
              Your cart is empty.
              <br />
              Add a pair to get started.
            </p>
            <Button variant="outline" onClick={onClose} className="mt-2">
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-6 py-4">
              <div className="flex flex-col gap-4">
                {items.map((item, idx) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize}`}
                    data-ocid={`cart.item.${idx + 1}`}
                    className="flex gap-3"
                  >
                    <img
                      src={getProductImage(item.product)}
                      alt={item.product.name}
                      className="w-20 h-20 object-cover rounded border border-border flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Size: {item.selectedSize} &middot;{" "}
                        {item.product.category}
                      </p>
                      <p className="text-sm font-semibold text-primary mt-1">
                        {formatPrice(item.product.price)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.selectedSize,
                              item.quantity - 1,
                            )
                          }
                          data-ocid={`cart.secondary_button.${idx + 1}`}
                          className="h-6 w-6 rounded border border-border flex items-center justify-center hover:border-primary transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-sm w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.selectedSize,
                              item.quantity + 1,
                            )
                          }
                          data-ocid={`cart.primary_button.${idx + 1}`}
                          className="h-6 w-6 rounded border border-border flex items-center justify-center hover:border-primary transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.product.id, item.selectedSize)
                          }
                          data-ocid={`cart.delete_button.${idx + 1}`}
                          className="ml-auto text-muted-foreground hover:text-destructive transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="px-6 py-4 border-t border-border">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-lg font-semibold font-display text-primary">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <Separator className="mb-4" />
              <Button
                className="w-full"
                onClick={handleCheckout}
                data-ocid="cart.submit_button"
              >
                Proceed to Checkout
              </Button>
              <Button
                variant="ghost"
                className="w-full mt-2 text-muted-foreground"
                onClick={onClose}
                data-ocid="cart.cancel_button"
              >
                Continue Shopping
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
