# Yassine Store

## Deploy on GitHub Pages

The GitHub Actions workflow deploys the site whenever changes are pushed to `main`. For this repository, the published URL will be:

`https://2ymenzitouni.github.io/Ecommerce_Yassine/`

Before deploying:

1. In GitHub, open **Settings → Pages** and set the source to **GitHub Actions**.
2. Under **Settings → Secrets and variables → Actions**, add repository secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Push to `main`, or run **Actions → Deploy to GitHub Pages → Run workflow**.
4. If using Supabase Auth externally, add the published URL to the Supabase Auth redirect allow-list.

The anon key is included in the published client bundle and is not a service secret. Never add a Supabase service-role key to GitHub Actions or a `VITE_` variable. The deployment workflow also publishes an SPA fallback for direct links and page refreshes.

## Supabase setup

The store uses Supabase for its product catalog, hero settings, customer orders, and uploaded images.

1. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` (copy `.env.example` if needed).
2. Confirm the provided tables, RLS policies, and `store-images` bucket are set up in Supabase.
3. Run `supabase/place_customer_order.sql` to add the transaction-safe customer order function.
4. Optionally run `supabase/seed.sql` to add the six sample products and default hero content.
5. Start the app with `npm run dev`.

The local `.env.local` file is ignored by git. Use only the Supabase anon/publishable key in the browser app; never put a service-role key in a `VITE_` variable.

### External admin authentication

Product and hero changes follow the provided RLS policies and require a Supabase session with `app_metadata.role` set to `admin`. Authentication is not implemented in this app; the external sign-in flow must create a Supabase session for the same project and browser origin so the Supabase client can use it.

Customer order creation is performed through the restricted `place_customer_order` database function. It inserts the order and its items together.

## Database structure

| Table | Purpose |
| --- | --- |
| `public.products` | Product catalog and inventory |
| `public.hero_settings` | Homepage hero content and visibility |
| `public.orders` | Customer and order summary |
| `public.order_items` | Product snapshots for each order |

### Products

`products` stores `id`, `name`, `category`, `price`, `original_price`, `discount`, `rating`, `review_count`, `stock`, `image`, `sub_images`, `description`, `colors`, `sizes`, and `created_at`. The `category` value is `clothes` or `bijoux`. Image collections and product options are stored as JSONB.

### Hero settings

`hero_settings` is a singleton row (`id = 1`) with `visible`, `badge`, `title`, `subtitle`, and `image`.

### Orders

`orders` stores the customer name, phone, address, total, and creation timestamp. `order_items` references the order and stores each product ID and purchase-time snapshot (`name`, `price`, `color`, `size`, and `qty`). Deleting an order cascades to its items.

## Image storage and compression

Uploaded product and hero images are compressed in the browser before upload to the public `store-images` bucket. Images are resized to a maximum dimension of 1920 pixels and encoded as WebP at high quality when that produces a smaller file; GIFs retain their original format. Uploads are limited to 5 MB after compression. Image URLs are saved in the corresponding product or hero row. The bundled sample products initially refer to images in `public/images`; replacing these through the dashboard uploads the new versions to Supabase Storage.

## Development

```sh
npm install
npm run dev
npm run build
npm run lint
```
