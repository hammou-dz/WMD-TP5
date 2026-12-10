# General Links Mobile

**Student name:** HOUACHE Hammou

## Description
Mobile version of the General Links e-commerce store (network, power and IT equipment), built with
React Native and Expo for TD-TP 5. It reuses the same Node.js / Express REST API and MongoDB database
as Labs 3 and 4 (no new backend). Users can browse and search the products, open a product page,
save favorites, manage a cart and send their order, register and log in.
Logged-in users can also add, edit and delete products.

```
React Native app (Expo)  →  Express REST API (Lab 3/4)  →  MongoDB
```

## Technologies used
React Native, Expo, JavaScript (ES6+), Redux Toolkit, React-Redux, React Navigation (bottom tabs +
native stack), AsyncStorage, Fetch API, Expo vector icons, Expo linear gradient.
Backend: Node.js, Express, MongoDB, Mongoose, JWT.

## API used
The backend from Lab 4 (`general-links-fullstack tp4/backend`).

| Screen / action | Request | Access |
|---|---|---|
| Product list | `GET /api/products` | Public |
| Register | `POST /api/auth/register` | Public |
| Login | `POST /api/auth/login` (returns a JWT) | Public |
| Add product | `POST /api/products` | JWT |
| Edit product | `PUT /api/products/:id` | JWT |
| Delete product | `DELETE /api/products/:id` | JWT |

Protected requests send the header `Authorization: Bearer <token>`.

## Screens
The app has 5 tabs at the bottom: **Home, Shop, Favorites, Cart, Account**.

- **Home**: header with search bar, promotion banner, categories, "New arrivals" and
  "Best prices" carousels.
- **Shop**: all the products in a 2-column grid, search, category filter, sort (newest, price).
  Pull down to refresh.
- **Product page**: large photo, category and stock badges, price, description, share button,
  favorite button, quantity selector and "Add to cart", similar products.
  Edit / Delete when logged in.
- **Favorites**: products saved with the heart button.
- **Cart**: photo, quantity + / -, remove, subtotal, delivery (free from 50 000 DA), total.
  "Send my order" shares the order summary (WhatsApp, SMS, e-mail...).
- **Account**: login / register, profile, statistics, store management (add product),
  about page with the photo credits, logout.
- **Product form**: add or edit a product, with image preview and input checks.

## Main features
- Products loaded from the API, with a loading indicator and an error message with "Try again"
  if the server cannot be reached.
- Navigation with React Navigation (bottom tabs + stack), badges on the Cart and Favorites tabs.
- Registration and login with JWT. The token is saved with AsyncStorage, so the user stays
  logged in when the app is reopened (until the token expires after 1 hour).
- The cart and the favorites are also saved on the phone (AsyncStorage).
- If the API answers 401 (expired token), the user is logged out.
- Add / edit / delete products for logged-in users, with error messages from the API.
- Global state with Redux Toolkit (products, auth, cart, favorites).
- App icon and splash screen.

## Project structure
```
App.js                      Redux Provider + navigation (tabs and stack)
src/api.js                  all HTTP requests to the API
src/store.js                Redux store: products, auth, cart, favorites
src/theme.js                colors, shared styles, helpers (price, stock, icons)
src/confirm.js              confirmation dialog
src/components/             AppButton, ProductCard, CategoryChips, QuantityStepper, EmptyState
src/screens/                Home, Shop, ProductDetails, Favorites, Cart, Account, Login,
                            ProductForm, Credits
src/data/credits.js         authors and licenses of the product photos
product-images/             product photos (see product-images/README.md for the credits)
scripts/add-products.js     adds the store products to the database through the API
```

## Product photos
The photos come from Wikimedia Commons (free licenses, credits in `product-images/README.md`
and in the app: Account > About & photo credits). They are stored in this repository and the
products use their GitHub links.

## Run the application

### 1. Start the backend (Lab 4)
```bash
cd "general-links-fullstack tp4/backend"
npm install
npm run dev        # http://localhost:3000
```
MongoDB must be configured in the backend `.env` (see the backend README).

To fill the database with the store products, register an account (in the app or with the API),
then run in this folder:
```bash
node scripts/add-products.js <email> <password>
```

### 2. Start the mobile app on the Android emulator
Requirements: Node.js and Android Studio with an Android Virtual Device (AVD).

1. Install Android Studio, open **More Actions > Virtual Device Manager**, create a device
   (for example Pixel) and start it.
2. In this folder:
   ```bash
   npm install
   npx expo start
   ```
3. Press **a** in the terminal: Expo installs Expo Go on the emulator and opens the app.

On the Android emulator, the address `10.0.2.2` means the computer, so the app uses
`http://10.0.2.2:3000/api` by default. Nothing to configure.

### Run on a real phone (optional)
Install **Expo Go** from the Play Store, connect the phone to the same Wi-Fi as the computer,
then create a `.env` file (copy `.env.example`) with the computer's IP address (`ipconfig`):
```
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api
```
Run `npx expo start` and scan the QR code with Expo Go. If the phone cannot reach the API,
allow Node.js through the Windows firewall.
