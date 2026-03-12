# Business Shoes Center

## Current State
New project with no existing code.

## Requested Changes (Diff)

### Add
- Full e-commerce storefront for a business/formal shoes center
- Product catalog with shoes listing (name, description, price, size options, category, image)
- Product detail page with size selector and add-to-cart
- Shopping cart with quantity management and total calculation
- Checkout flow with order placement
- Admin panel (login-gated) to manage products (add, edit, delete)
- Order management for admin to view orders
- Category filtering and product search
- Featured/bestseller product section on homepage

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: Products CRUD (id, name, description, price, sizes, category, imageUrl, featured, stock), Orders (id, items, total, status, timestamp), Cart is frontend-only state
2. Authorization for admin role gating
3. Blob storage for product images
4. Frontend: Homepage with hero + featured products, catalog page with filters, product detail, cart drawer, checkout form, admin dashboard
