# Yassine Store

## Database Structure

This project does not use a server-side or relational database. Data is stored in the browser with `localStorage`, and the JSON-compatible collections are managed by `src/context/StoreContext.jsx`.

### Storage Keys

| Storage key | Data type | Default value | Description |
| --- | --- | --- | --- |
| `carthage_loom_products_v1` | `Product[]` | `INITIAL_PRODUCTS` | Products displayed in the store and managed by the dashboard |
| `carthage_loom_cart_v1` | `CartItem[]` | `INITIAL_CART_ITEMS` | Items currently in the customer's cart |
| `carthage_loom_hero_v1` | `HeroSettings` | `INITIAL_HERO_SETTINGS` | Homepage hero banner configuration |
| `carthage_loom_orders_v1` | `Order[]` | `[]` | Submitted customer orders |

## Entities

### Product

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique product identifier |
| `name` | `string` | Product name |
| `category` | `string` | Category identifier: `clothes` or `bijoux` |
| `price` | `number` | Current selling price in Tunisian dinars |
| `originalPrice` | `number \| null` | Price before discount |
| `discount` | `number` | Discount percentage |
| `rating` | `number` | Product rating |
| `reviewCount` | `number` | Number of reviews |
| `stock` | `number` | Available stock quantity |
| `image` | `string` | Main product image URL or data URL |
| `subImages` | `string[]` | Additional product image URLs or data URLs |
| `description` | `string` | Product description |
| `colors` | `ProductColor[]` | Available colors |
| `sizes` | `string[]` | Available sizes |

Example:

```json
{
  "id": "1",
  "name": "تونيك كتان مطرز",
  "category": "clothes",
  "price": 145,
  "originalPrice": 180,
  "discount": 20,
  "rating": 4.8,
  "reviewCount": 24,
  "stock": 14,
  "image": "/images/prod_linen_tunic.jpg",
  "subImages": [
    "/images/prod_tunic_detail_1.jpg",
    "/images/prod_tunic_detail_2.jpg",
    "/images/prod_tunic_detail_3.jpg"
  ],
  "description": "تونيك صيفي من الكتان التونسي الطبيعي.",
  "colors": [
    {
      "name": "أبيض عاجي",
      "hex": "#F8F6F2",
      "image": "/images/prod_linen_tunic.jpg"
    }
  ],
  "sizes": ["S", "M", "L", "XL"]
}
```

### ProductColor

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Color name |
| `hex` | `string` | Color hexadecimal value |
| `image` | `string` | Image associated with the color |

### CartItem

| Field | Type | Description |
| --- | --- | --- |
| `key` | `string` | Unique cart key generated from product, color, and size |
| `productId` | `string` | References `Product.id` |
| `name` | `string` | Product name snapshot |
| `category` | `string` | Product category snapshot |
| `price` | `number` | Unit price snapshot |
| `image` | `string` | Product image snapshot |
| `color` | `string` | Selected color |
| `size` | `string` | Selected size |
| `qty` | `number` | Ordered quantity |

Cart keys use the format:

```text
<productId>-<color>-<size>
```

### HeroSettings

| Field | Type | Description |
| --- | --- | --- |
| `visible` | `boolean` | Whether the homepage hero is visible |
| `badge` | `string` | Badge text |
| `title` | `string` | Hero title |
| `subtitle` | `string` | Hero subtitle |
| `image` | `string` | Hero image URL or data URL |

### Order

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Order identifier in `ORD-` format |
| `createdAt` | `string` | ISO 8601 order creation timestamp |
| `customerName` | `string` | Customer full name |
| `customerPhone` | `string` | Customer phone number |
| `customerAddress` | `string` | Customer address |
| `items` | `OrderItem[]` | Purchased product items |
| `total` | `number` | Final order total |

### OrderItem

| Field | Type | Description |
| --- | --- | --- |
| `productId` | `string` | References `Product.id` |
| `name` | `string` | Product name snapshot |
| `price` | `number` | Unit price snapshot |
| `color` | `string` | Selected color |
| `size` | `string` | Selected size |
| `qty` | `number` | Ordered quantity |

## Relationships

- One `Product` has many `ProductColor` entries.
- One `CartItem` references one `Product` through `productId`.
- One `Order` has many `OrderItem` entries.
- One `OrderItem` references one `Product` through `productId`.
- Orders and cart items keep product names, prices, images, colors, and sizes as snapshots instead of joining the current product record.

## Data Behavior

- Initial product, cart, and hero values come from `src/data/initialData.js`.
- Creating a product generates an ID using `Date.now()`.
- Creating an order generates an ID using `ORD-` plus the final six digits of `Date.now()`.
- Adding or deleting products, updating the cart, changing hero settings, or submitting an order updates React state and persists the corresponding collection to `localStorage`.
- No backend API, database server, authentication database, or persistent cross-device storage is currently implemented.
