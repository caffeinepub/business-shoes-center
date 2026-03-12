import { Button } from "@/components/ui/button";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Loader2,
  LogIn,
  Package,
  ShoppingCart,
} from "lucide-react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useIsAdmin } from "../../hooks/useQueries";

export default function AdminLayout() {
  const { data: isAdmin, isLoading } = useIsAdmin();
  const { login, loginStatus, identity } = useInternetIdentity();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isLoggingIn = loginStatus === "logging-in";

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center min-h-[60vh]"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-sm text-center">
        <div className="rounded-xl border border-border bg-card p-8 space-y-5">
          <LayoutDashboard className="h-10 w-10 text-primary mx-auto" />
          <h2 className="font-display text-2xl font-semibold">Admin Access</h2>
          <p className="text-sm text-muted-foreground">
            Sign in with Internet Identity to access the admin dashboard.
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full"
            data-ocid="admin.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" /> Sign In
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-sm text-center">
        <div className="rounded-xl border border-border bg-card p-8 space-y-4">
          <p className="text-4xl">🔒</p>
          <h2 className="font-display text-2xl font-semibold">
            Access Restricted
          </h2>
          <p className="text-sm text-muted-foreground">
            Your account does not have admin privileges.
          </p>
          <Button asChild variant="outline" data-ocid="admin.secondary_button">
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: "Products", to: "/admin", icon: Package },
    { label: "Orders", to: "/admin/orders", icon: ShoppingCart },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
          Dashboard
        </p>
        <h1 className="font-display text-3xl font-semibold">Admin Panel</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-8">
        {navItems.map(({ label, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            data-ocid={`admin.tab.${label.toLowerCase()}`}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              currentPath === to
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </div>

      <Outlet />
    </div>
  );
}
