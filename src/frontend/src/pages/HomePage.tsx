import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, RefreshCw, Truck } from "lucide-react";
import {
  CATEGORIES,
  formatPrice,
  getProductImage,
} from "../data/sampleProducts";
import { useListFeaturedProducts } from "../hooks/useQueries";

const CATEGORY_ICONS: Record<string, string> = {
  Oxford: "👞",
  Derby: "👟",
  Loafer: "🥿",
  "Monk Strap": "👞",
  "Chelsea Boot": "👢",
  Sneaker: "👟",
};

export default function HomePage() {
  const { data: featured, isLoading } = useListFeaturedProducts();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/assets/generated/shoe-hero-editorial.dim_1200x700.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="relative container mx-auto px-4 py-28 md:py-40">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.4em] text-primary mb-4">
              New Season &bull; 2026 Collection
            </p>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-semibold leading-tight mb-6">
              Crafted for the{" "}
              <em className="not-italic text-primary">Exceptional</em>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mb-8 leading-relaxed max-w-md">
              Premium business footwear engineered for the modern executive.
              Where heritage craftsmanship meets contemporary demand.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild data-ocid="hero.primary_button">
                <Link to="/shop" search={{ category: undefined }}>
                  Shop Collection <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                data-ocid="hero.secondary_button"
              >
                <Link to="/shop" search={{ category: undefined }}>
                  Explore Categories
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="border-y border-border py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Truck,
                label: "Free Shipping",
                desc: "On orders over $200",
              },
              {
                icon: RefreshCw,
                label: "Free Returns",
                desc: "30-day hassle-free returns",
              },
              {
                icon: Award,
                label: "Lifetime Craftsmanship",
                desc: "Resoleable Goodyear welt",
              },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
              Handpicked
            </p>
            <h2 className="font-display text-4xl font-semibold">
              Featured Styles
            </h2>
          </div>
          <Button variant="ghost" asChild data-ocid="featured.primary_button">
            <Link
              to="/shop"
              search={{ category: undefined }}
              className="text-primary hover:text-primary"
            >
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          data-ocid="featured.list"
        >
          {isLoading
            ? ["f1", "f2", "f3", "f4"].map((k, pos) => (
                <div
                  key={k}
                  data-ocid={`featured.item.${pos + 1}`}
                  className="space-y-3"
                >
                  <Skeleton className="aspect-square rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            : featured?.slice(0, 4).map((product, idx) => (
                <Link
                  key={product.id.toString()}
                  to="/shop/$productId"
                  params={{ productId: product.id.toString() }}
                  data-ocid={`featured.item.${idx + 1}`}
                  className="group card-hover block"
                >
                  <div className="aspect-square overflow-hidden rounded-lg bg-card border border-border mb-3">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="px-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          {product.category}
                        </p>
                        <p className="font-medium text-sm leading-snug">
                          {product.name}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className="shrink-0 text-primary font-semibold"
                      >
                        {formatPrice(product.price)}
                      </Badge>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-card border-y border-border py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
              Explore
            </p>
            <h2 className="font-display text-4xl font-semibold">
              Shop by Style
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {CATEGORIES.map((cat, idx) => (
              <Link
                key={cat}
                to="/shop"
                search={{ category: cat }}
                data-ocid={`category.item.${idx + 1}`}
                className="group flex flex-col items-center justify-center gap-2 p-5 rounded-lg border border-border bg-background hover:border-primary hover:bg-primary/5 transition-all text-center"
              >
                <span className="text-3xl">{CATEGORY_ICONS[cat] ?? "👞"}</span>
                <span className="text-xs font-medium tracking-wide">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="container mx-auto px-4 py-20">
        <div className="rounded-2xl bg-primary/10 border border-primary/20 px-8 py-14 text-center">
          <p className="text-xs uppercase tracking-widest text-primary mb-3">
            Bespoke Experience
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">
            Not sure which pair is right for you?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Browse our curated collection and find the style that speaks to your
            ambition.
          </p>
          <Button size="lg" asChild data-ocid="cta.primary_button">
            <Link to="/shop" search={{ category: undefined }}>
              Discover Your Pair <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
