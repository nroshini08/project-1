const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
  { id: "p1", name: "Blush Garden Roses", category: "Birthday", price: 68, image: "photo-1490750967868-88aa4486c946", description: "Soft pink roses gathered with delicate seasonal blooms.", badge: "Bestseller" },
  { id: "p2", name: "Sunday Peony Bouquet", category: "Anniversary", price: 84, image: "photo-1520763185298-1b434c919102", description: "Cloud-soft peonies and garden roses, wrapped by hand.", badge: "Loved" },
  { id: "p3", name: "Wildflower Daydream", category: "Just Because", price: 56, image: "photo-1494972308805-463bc619d34e", description: "A joyful mix of meadow flowers in the prettiest palette.", badge: "" },
  { id: "p4", name: "The Juliet Rose Box", category: "Anniversary", price: 92, image: "photo-1525310072745-f49212b5ac6d", description: "A keepsake box filled with velvety, blush-toned roses.", badge: "Luxury" },
  { id: "p5", name: "Forever & Always", category: "Wedding", price: 110, image: "photo-1523438885200-e635ba2c371e", description: "An elegant arrangement for life's most beautiful promise.", badge: "Editor's pick" },
  { id: "p6", name: "Sweetheart Tulips", category: "Valentine's Day", price: 62, image: "photo-1520857014576-2c4f4c972b57", description: "Fresh tulips in romantic pinks, ready to make them smile.", badge: "" },
  { id: "p7", name: "Golden Hour Sunflowers", category: "Birthday", price: 54, image: "photo-1470252649378-9c29740c9fa8", description: "A bright, sunshine-filled bunch with a little wild charm.", badge: "Bestseller" },
  { id: "p8", name: "The Blush Edit", category: "Anniversary", price: 78, image: "photo-1487530811176-3780de880c2d", description: "Blush roses, airy whites, and a touch of eucalyptus.", badge: "" },
  { id: "p9", name: "Daisy Chain", category: "Just Because", price: 48, image: "photo-1495231916356-a86217efff12", description: "A sweet, fresh-picked arrangement of happy daisies.", badge: "Under $50" },
  { id: "p10", name: "Velvet Valentine", category: "Valentine's Day", price: 96, image: "photo-1518895949257-7621c3c786d7", description: "A dozen richly colored roses, wrapped in soft paper.", badge: "Limited" },
  { id: "p11", name: "Something Blue", category: "Wedding", price: 88, image: "photo-1494625927555-6ec4433b1571", description: "Dreamy ivory blooms with gentle blue seasonal accents.", badge: "" },
  { id: "p12", name: "Little Thank You", category: "Thank You", price: 52, image: "photo-1508610048659-a06b669e3321", description: "A thoughtful petite bouquet for someone wonderful.", badge: "Thoughtful" }
];

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/orders", (req, res) => {
  const { customer, items } = req.body || {};
  const requiredFields = ["name", "email", "phone", "address", "city", "postalCode", "deliveryDate"];
  if (!customer || requiredFields.some((field) => typeof customer[field] !== "string" || !customer[field].trim())) {
    return res.status(400).json({ error: "Please provide all required delivery details." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Your cart is empty." });
  }

  const orderItems = [];
  for (const item of items) {
    const product = products.find((entry) => entry.id === item.id);
    if (!product || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return res.status(400).json({ error: "One or more cart items are invalid." });
    }
    orderItems.push({ id: product.id, name: product.name, price: product.price, quantity: item.quantity });
  }

  const order = {
    orderNumber: `BB-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    customer: Object.fromEntries(requiredFields.map((field) => [field, customer[field].trim()])),
    items: orderItems,
    total: orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    createdAt: new Date().toISOString()
  };
  res.status(201).json({ message: "Your demo order is confirmed!", orderNumber: order.orderNumber, total: order.total });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Bloom & Bliss is ready at http://localhost:${PORT}`);
});
