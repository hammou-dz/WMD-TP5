# General Links Mobile

**Student name:** HOUACHE Hammou

## Description
Mobile version of the General Links e-commerce store (network and IT equipment), built with React Native and Expo
for TD-TP 5. It reuses the same Node.js / Express REST API and MongoDB database as Labs 3 and 4
(no new backend). Users can browse the products, open a product, manage a cart, register and log in.
Logged-in users can also add, edit and delete products.

```
React Native app (Expo)  →  Express REST API (Lab 3/4)  →  MongoDB
```

## Technologies used
React Native, Expo, JavaScript (ES6+), Redux Toolkit, React-Redux, React Navigation (native stack),
AsyncStorage, Fetch API. Backend: Node.js, Express, MongoDB, Mongoose, JWT.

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
- **Products**: list of products from MongoDB (FlatList), category filter, pull to refresh,
  Cart and Login / Logout buttons in the header, "+ Add product" when logged in.
- **Product details**: image, price, stock, description, "Add to cart", Edit / Delete when logged in.
- **Cart**: products in the cart, quantity + / -, remove, total, empty cart.
- **Account**: login and registration form.
- **Product form**: add or edit a product.

## Main features
- Products loaded from the API, with a loading indicator and an error message with "Try again"
  if the server cannot be reached.
- Product selection and navigation between screens (React Navigation).
- Registration and login with JWT. The token is saved with AsyncStorage, so the user stays
  logged in when the app is reopened (until the token expires after 1 hour).
- If the API answers 401 (expired token), the user is logged out.
- Add / edit / delete products for logged-in users, with error messages from the API.
- Cart managed with Redux (add, quantity, remove, total).

## Project structure
```
App.js                      navigation + Redux Provider
src/api.js                  all HTTP requests to the API
src/store.js                Redux store: products, auth, cart
src/theme.js                colors and shared styles
src/confirm.js              confirmation dialog before delete
src/components/             AppButton, ProductItem, HeaderButtons
src/screens/                Products, ProductDetails, Cart, Login, ProductForm
```

## Run the application

### 1. Start the backend (Lab 4)
```bash
cd "general-links-fullstack tp4/backend"
npm install
npm run dev        # http://localhost:3000
```
MongoDB must be configured in the backend `.env` (see the backend README).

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
