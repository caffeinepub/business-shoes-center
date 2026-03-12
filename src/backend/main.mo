import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Text "mo:core/Text";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Core Types
  type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    imageUrl : ?Text;
    featured : Bool;
    stock : Nat;
    sizes : [Text];
    imageBlob : ?Storage.ExternalBlob;
  };

  type Order = {
    id : Nat;
    buyerName : Text;
    buyerEmail : Text;
    totalAmount : Nat;
    status : Text;
    createdAt : Time.Time;
    items : [OrderItem];
  };

  type OrderItem = {
    productId : Nat;
    productName : Text;
    size : Text;
    quantity : Nat;
    price : Nat;
  };

  module Product {
    public func compare(a : Product, b : Product) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  // State
  var nextProductId = 1;
  var nextOrderId = 1;

  let accessControlState = AccessControl.initState();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();
  let categories = Set.empty<Text>();

  include MixinStorage();
  include MixinAuthorization(accessControlState);

  // Product Management (Admin)
  public shared ({ caller }) func createProduct(name : Text, description : Text, price : Nat, category : Text, featured : Bool, stock : Nat, sizes : [Text], imageUrl : ?Text, blob : ?Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };

    let productId = nextProductId;
    let product : Product = {
      id = productId;
      name;
      description;
      price;
      category;
      featured;
      stock;
      sizes;
      imageUrl;
      imageBlob = blob;
    };

    products.add(productId, product);
    categories.add(category);
    nextProductId += 1;
    productId;
  };

  public shared ({ caller }) func updateProduct(productId : Nat, name : Text, description : Text, price : Nat, category : Text, featured : Bool, stock : Nat, sizes : [Text], imageUrl : ?Text, blob : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    let existing = switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };

    let updated : Product = {
      id = productId;
      name;
      description;
      price;
      category;
      featured;
      stock;
      sizes;
      imageUrl;
      imageBlob = blob;
    };

    products.add(productId, updated);
    categories.add(category);
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { () };
    };
    products.remove(productId);
  };

  // Product Queries (Public)
  public query ({ caller }) func getProduct(productId : Nat) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func listProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func listFeaturedProducts() : async [Product] {
    let featured = products.values().toArray().filter(func(p) { p.featured });
    featured.sort();
  };

  public query ({ caller }) func listProductsByCategory(category : Text) : async [Product] {
    let filtered = products.values().toArray().filter(func(p) { p.category == category });
    filtered.sort();
  };

  public query ({ caller }) func getCategories() : async [Text] {
    categories.toArray();
  };

  // Order Management
  public shared ({ caller }) func placeOrder(buyerName : Text, buyerEmail : Text, items : [OrderItem]) : async Nat {
    var totalAmount = 0;
    for (item in items.values()) {
      totalAmount += item.price * item.quantity;
    };

    let orderId = nextOrderId;
    let order : Order = {
      id = orderId;
      buyerName;
      buyerEmail;
      totalAmount;
      status = "Pending";
      createdAt = Time.now();
      items;
    };

    orders.add(orderId, order);
    nextOrderId += 1;
    orderId;
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async ?Order {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view order details");
    };
    orders.get(orderId);
  };

  public query ({ caller }) func getOrderByEmail(email : Text) : async [Order] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can query orders by email");
    };
    let filtered = orders.values().toArray().filter(func(o) { o.buyerEmail == email });
    filtered;
  };

  // Admin Order Management
  public query ({ caller }) func listOrders() : async [Order] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view orders");
    };
    orders.values().toArray();
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    let existing = switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };

    let updated : Order = {
      id = orderId;
      buyerName = existing.buyerName;
      buyerEmail = existing.buyerEmail;
      totalAmount = existing.totalAmount;
      status;
      createdAt = existing.createdAt;
      items = existing.items;
    };

    orders.add(orderId, updated);
  };

  // Stock Management
  public shared ({ caller }) func updateStock(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update stock");
    };
    let existing = switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };

    let updated : Product = {
      id = productId;
      name = existing.name;
      description = existing.description;
      price = existing.price;
      category = existing.category;
      featured = existing.featured;
      stock = quantity;
      sizes = existing.sizes;
      imageUrl = existing.imageUrl;
      imageBlob = existing.imageBlob;
    };

    products.add(productId, updated);
  };
};
