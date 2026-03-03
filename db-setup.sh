#!/bin/bash
# db-setup.sh — Seeds initial product data into MongoDB (run inside a node or via mongosh)

echo "Setting up ShopFlow MongoDB database..."

mongosh "mongodb://localhost:27017" <<EOF
use shopflow;

db.createCollection("products");
db.createCollection("users");
db.createCollection("orders");

db.products.insertMany([
  { name: "iPhone 15 Pro",    price: 999,  quantity: 20, category: "Electronics", description: "Latest iPhone with titanium design" },
  { name: "Samsung Galaxy S24",price: 799, quantity: 15, category: "Electronics", description: "Android flagship with AI features" },
  { name: "MacBook Pro M3",   price: 1999, quantity: 10, category: "Computers",   description: "Apple silicon powerhouse laptop" },
  { name: "Sony WH-1000XM5", price: 349,  quantity: 30, category: "Audio",       description: "Industry-leading noise cancelling headphones" },
  { name: "iPad Air",         price: 599,  quantity: 25, category: "Tablets",     description: "Powerful thin and light tablet" },
  { name: "AirPods Pro",      price: 249,  quantity: 40, category: "Audio",       description: "Active noise cancellation earbuds" },
]);

print("✅ Database seeded with", db.products.countDocuments(), "products.");
EOF

echo "Database setup complete!"
