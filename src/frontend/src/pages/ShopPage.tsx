import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useSearch } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CATEGORIES,
  formatPrice,
  getProductImage,
} from "../data/sampleProducts";
import { useListProducts } from "../hooks/useQueries";

export default function ShopPage() {
  const search = useSearch({ from: "/shop" }) as { category?: string };
  const [selectedCategory, setSelectedCategory] = useState<string>(
    search.category ?? "All",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data: products, isLoading } = useListProducts();

  const filtered = useMemo(() => {
    if (!products) return [];
    let result = products;
    if (selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    return result;
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Page Header */}
      <div className="mb-8">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
          Our Collection
        </p>
        <h1 className="font-display text-4xl font-semibold">All Styles</h1>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search shoes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-ocid="shop.search_input"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          className="sm:hidden flex items-center gap-2"
          onClick={() => setShowFilters(!showFilters)}
          data-ocid="shop.toggle"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`${
            showFilters ? "block" : "hidden"
          } sm:block w-full sm:w-48 lg:w-56 shrink-0`}
        >
          <div className="sticky top-24">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
              Category
            </p>
            <div className="flex flex-col gap-1">
              {["All", ...CATEGORIES].map((cat, idx) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  data-ocid={`shop.tab.${idx + 1}`}
                  className={`text-left text-sm px-3 py-2 rounded transition-colors ${
                    selectedCategory === cat
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground/70 hover:text-primary hover:bg-primary/5"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {isLoading ? (
                <Skeleton className="h-4 w-24 inline-block" />
              ) : (
                `${filtered.length} ${filtered.length === 1 ? "result" : "results"}`
              )}
            </p>
            {selectedCategory !== "All" && (
              <Badge
                variant="secondary"
                className="cursor-pointer"
                onClick={() => setSelectedCategory("All")}
              >
                {selectedCategory} <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
          </div>

          {isLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              data-ocid="shop.loading_state"
            >
              {["s1", "s2", "s3", "s4", "s5", "s6"].map((k) => (
                <div key={k} className="space-y-3">
                  <Skeleton className="aspect-square rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-24 text-center"
              data-ocid="shop.empty_state"
            >
              <p className="text-4xl mb-4">👞</p>
              <p className="text-muted-foreground">
                No shoes found matching your criteria.
              </p>
              <Button
                variant="ghost"
                className="mt-4"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              data-ocid="shop.list"
            >
              {filtered.map((product, idx) => (
                <Link
                  key={product.id.toString()}
                  to="/shop/$productId"
                  params={{ productId: product.id.toString() }}
                  data-ocid={`shop.item.${idx + 1}`}
                  className="group card-hover block"
                >
                  <div className="aspect-square overflow-hidden rounded-lg bg-card border border-border mb-3">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="px-1">
                    <p className="text-xs text-muted-foreground mb-1">
                      {product.category}
                    </p>
                    <p className="font-medium text-sm">{product.name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-primary font-semibold">
                        {formatPrice(product.price)}
                      </p>
                      {Number(product.stock) <= 5 &&
                        Number(product.stock) > 0 && (
                          <Badge variant="destructive" className="text-[10px]">
                            Low Stock
                          </Badge>
                        )}
                      {Number(product.stock) === 0 && (
                        <Badge variant="secondary" className="text-[10px]">
                          Sold Out
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
