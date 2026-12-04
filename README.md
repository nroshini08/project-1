# Bloom & Bliss — Online Flower Shop

A responsive floral storefront built with HTML, CSS, vanilla JavaScript, Node.js, and Express. It includes a product catalog, occasion filters, search, a localStorage cart and wishlist, and a demo checkout. No payment information is collected.

## Run locally

1. Install [Node.js](https://nodejs.org/) if it is not already installed.
2. From this project folder, run:

   ```sh
   npm install
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000).

Use `Ctrl+C` in the terminal to stop the server.

## API

- `GET /api/products` returns the flower catalog.
- `POST /api/orders` validates delivery details and cart product IDs, then returns a demo confirmation. Orders are not charged or persisted.

Product photography is loaded from Unsplash and requires an internet connection.
