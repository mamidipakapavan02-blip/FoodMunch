# Food Munch – Modern Food Ordering Website (Frontend)

Food Munch is a responsive, interactive frontend food ordering website built exclusively with **HTML5**, **CSS3**, **Vanilla JavaScript**, and **Bootstrap 4.5.2**.

---

## Key Features

- **Custom Brand Identity**: Original SVG Food Munch logo (`assets/logo/food-munch-logo.svg`), dark-footer variant (`food-munch-logo-light.svg`), and favicon (`favicon.svg`).
- **Redesigned Homepage (`home.html`)**: Full-bleed hero banner, live dish search bar, 8 popular food categories, bestselling dishes, today's special offers & promo codes, why-choose-us section, customer testimonials, newsletter subscription, and dark footer.
- **8 Complete Menu Category Pages**:
  - `Biryani.html`, `vegstarters.html`, `nonvegstarters.html`, `soups.html`, `fish.html`, `noodle.html`, `salad.html`, `dessert.html`
  - Every card displays dish photography (with automatic fallback), Veg/Non-Veg indicator, star rating, prep time, price in ₹, Quick View modal, Wishlist heart, and Add-to-Cart / quantity stepper.
- **Interactive JavaScript Features (`js/`)**:
  - **Shopping Cart (`js/cart.js`)**: Slide-over cart drawer with add, remove, `+`/`-` quantity controls, live subtotal, delivery fee calculation (free above ₹499), 5% GST estimate, empty-cart SVG state, and `localStorage` persistence.
  - **Search & Filtering (`js/main.js`)**: Instant dish search, Veg/Non-Veg/Popular/Under-₹250 filter buttons, price & rating sorting, and friendly empty-state reset.
  - **Wishlist & Recently Viewed**: Save favourite dishes in `localStorage` and view recently inspected items.
  - **Toast Notifications & Back-to-Top**: Instant feedback on every user action.
  - **Checkout & Table Booking Demo (`js/checkout.js`)**: Form validation, promo codes (`FOODMUNCH50` & `WELCOME10`), Cash on Delivery / UPI demo selection, and order confirmation receipt (purely frontend simulation; no real payments are processed).

---

## Folder Structure

```text
food munch/
├── home.html
├── explore.html
├── why.html
├── follow.html
├── payment.html
├── table.html
├── Biryani.html
├── dessert.html
├── fish.html
├── noodle.html
├── salad.html
├── soups.html
├── vegstarters.html
├── nonvegstarters.html
├── css/
│   └── style.css
├── js/
│   ├── menu.js
│   ├── cart.js
│   ├── main.js
│   └── checkout.js
├── assets/
│   ├── images/
│   └── logo/
└── README.md
```

---

## How to Run Locally

1. Open the `food munch` folder on your computer.
2. Double-click **`home.html`** to open it directly in Chrome, Edge, or Firefox.
3. *(Optional)* For a local development server, run `python -m http.server 8000` inside the `food munch` directory and visit `http://localhost:8000/home.html`.
