import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../../backend";
import {
  CATEGORIES,
  formatPrice,
  getProductImage,
} from "../../data/sampleProducts";
import {
  useCreateProduct,
  useDeleteProduct,
  useListProducts,
  useUpdateProduct,
} from "../../hooks/useQueries";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  category: string;
  featured: boolean;
  stock: string;
  sizes: string;
  imageUrl: string;
  imageFile: File | null;
}

const DEFAULT_FORM: ProductForm = {
  name: "",
  description: "",
  price: "",
  category: "Oxford",
  featured: false,
  stock: "10",
  sizes: "7,7.5,8,8.5,9,9.5,10,10.5,11",
  imageUrl: "",
  imageFile: null,
};

function productToForm(p: Product): ProductForm {
  return {
    name: p.name,
    description: p.description,
    price: (Number(p.price) / 100).toFixed(2),
    category: p.category,
    featured: p.featured,
    stock: p.stock.toString(),
    sizes: p.sizes.join(","),
    imageUrl: p.imageUrl ?? "",
    imageFile: null,
  };
}

export default function AdminProductsPage() {
  const { data: products, isLoading } = useListProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(DEFAULT_FORM);

  const openCreate = () => {
    setEditingProduct(null);
    setForm(DEFAULT_FORM);
    setDialogOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setForm(productToForm(p));
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    const price = Math.round(Number.parseFloat(form.price) * 100);
    if (Number.isNaN(price) || price <= 0) {
      toast.error("Enter a valid price");
      return;
    }
    const payload = {
      name: form.name,
      description: form.description,
      price: BigInt(price),
      category: form.category,
      featured: form.featured,
      stock: BigInt(Number.parseInt(form.stock) || 0),
      sizes: form.sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: form.imageUrl || null,
      imageFile: form.imageFile,
    };
    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({
          productId: editingProduct.id,
          ...payload,
        });
        toast.success("Product updated");
      } else {
        await createProduct.mutateAsync(payload);
        toast.success("Product created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteProduct.mutateAsync(id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {products?.length ?? 0} products total
        </p>
        <Button onClick={openCreate} data-ocid="admin.open_modal_button">
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Product List */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.loading_state">
          {["p1", "p2", "p3", "p4"].map((k) => (
            <Skeleton key={k} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : products?.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="admin.empty_state"
        >
          <p>No products yet. Add your first product.</p>
        </div>
      ) : (
        <div className="space-y-3" data-ocid="admin.list">
          {products?.map((product, idx) => (
            <div
              key={product.id.toString()}
              data-ocid={`admin.item.${idx + 1}`}
              className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card"
            >
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="w-14 h-14 object-cover rounded border border-border flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium truncate">{product.name}</p>
                  {product.featured && (
                    <Badge className="text-[10px]">Featured</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {product.category} &middot; Stock: {product.stock.toString()}{" "}
                  &middot; {formatPrice(product.price)}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-auto shrink-0">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => openEdit(product)}
                  data-ocid={`admin.edit_button.${idx + 1}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      data-ocid={`admin.delete_button.${idx + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent data-ocid="admin.dialog">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Product?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete &ldquo;{product.name}
                        &rdquo;. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-ocid="admin.cancel_button">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(product.id)}
                        data-ocid="admin.confirm_button"
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="admin.modal"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingProduct ? "Edit Product" : "New Product"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Name</Label>
              <Input
                id="prod-name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Venetian Cap-Toe Oxford"
                data-ocid="admin.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-desc">Description</Label>
              <Textarea
                id="prod-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={3}
                data-ocid="admin.textarea"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="prod-price">Price (USD)</Label>
                <Input
                  id="prod-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, price: e.target.value }))
                  }
                  placeholder="129.99"
                  data-ocid="admin.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-stock">Stock</Label>
                <Input
                  id="prod-stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, stock: e.target.value }))
                  }
                  data-ocid="admin.input"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-category">Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
              >
                <SelectTrigger id="prod-category" data-ocid="admin.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-sizes">Sizes (comma-separated)</Label>
              <Input
                id="prod-sizes"
                value={form.sizes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sizes: e.target.value }))
                }
                placeholder="7,7.5,8,8.5,9,9.5,10"
                data-ocid="admin.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-img-url">Image URL (optional)</Label>
              <Input
                id="prod-img-url"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, imageUrl: e.target.value }))
                }
                placeholder="https://..."
                data-ocid="admin.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Upload Image (optional)</Label>
              <label
                className="flex items-center gap-2 px-4 py-2.5 rounded border border-border border-dashed cursor-pointer hover:border-primary transition-colors"
                data-ocid="admin.upload_button"
              >
                <Upload className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {form.imageFile ? form.imageFile.name : "Choose file"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      imageFile: e.target.files?.[0] ?? null,
                    }))
                  }
                />
              </label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="prod-featured"
                checked={form.featured}
                onCheckedChange={(v) => setForm((f) => ({ ...f, featured: v }))}
                data-ocid="admin.switch"
              />
              <Label htmlFor="prod-featured">Featured product</Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="admin.save_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : editingProduct ? (
                "Save Changes"
              ) : (
                "Create Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
