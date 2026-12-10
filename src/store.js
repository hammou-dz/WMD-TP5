import {
  configureStore, createSlice, createAsyncThunk, isPending, isFulfilled, isRejected,
} from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "./api";

// Global state:
// {
//   app:       { ready }  (true when the saved data is loaded)
//   products:  { items, status: "idle" | "loading" | "succeeded" | "failed", error, saving, saveError },
//   auth:      { token, user: { id, email }, status, error },
//   cart:      [ { id: "<MongoDB _id>", qty } ]
//   favorites: [ "<MongoDB _id>" ]
// }

const TOKEN_KEY = "gl_token";

// Reads the JWT payload (id, email, exp). Returns null if the token is expired or invalid.
function decodeToken(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(part));
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return { id: payload.id, email: payload.email };
  } catch {
    return null;
  }
}

// ---------- AUTH ----------

const CART_KEY = "gl_cart";
const FAVORITES_KEY = "gl_favorites";

// When the app starts: read what is saved on the phone (AsyncStorage = localStorage of the phone):
// the login token, the cart and the favorites
export const restoreSession = createAsyncThunk("app/restore", async () => {
  const [[, token], [, cart], [, favorites]] = await AsyncStorage.multiGet([TOKEN_KEY, CART_KEY, FAVORITES_KEY]);
  const user = token ? decodeToken(token) : null;
  if (token && !user) await AsyncStorage.removeItem(TOKEN_KEY);
  const parse = (text) => {
    try {
      const value = JSON.parse(text);
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };
  return { auth: user ? { token, user } : null, cart: parse(cart), favorites: parse(favorites) };
});

export const login = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const { token } = await api.login(credentials);
    await AsyncStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const register = createAsyncThunk("auth/register", async (user, { dispatch, rejectWithValue }) => {
  try {
    await api.register(user);
  } catch (err) {
    return rejectWithValue(err.message);
  }
  // account created: log in directly
  const result = await dispatch(login({ email: user.email, password: user.password }));
  if (login.rejected.match(result)) return rejectWithValue(result.payload);
});

export const logout = createAsyncThunk("auth/logout", async () => {
  await AsyncStorage.removeItem(TOKEN_KEY);
});

const authSlice = createSlice({
  name: "auth",
  initialState: { token: null, user: null, status: "idle", error: null },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload.auth) {
          state.token = action.payload.auth.token;
          state.user = action.payload.auth.user;
        }
      })
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "idle";
        state.token = action.payload;
        state.user = decodeToken(action.payload);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload;
      })
      .addCase(register.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.token = null;
        state.user = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;

// ---------- PRODUCTS ----------

// For protected requests: send the token, log out if the server answers 401
function protectedCall(fn) {
  return async (arg, { getState, dispatch, rejectWithValue }) => {
    try {
      return await fn(arg, getState().auth.token);
    } catch (err) {
      if (err.status === 401) {
        dispatch(logout());
        return rejectWithValue("Your session has expired. Please log in again.");
      }
      return rejectWithValue(err.message);
    }
  };
}

export const fetchProducts = createAsyncThunk("products/fetch", async (_, { rejectWithValue }) => {
  try {
    return await api.getProducts();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createProduct = createAsyncThunk(
  "products/create",
  protectedCall((product, token) => api.createProduct(product, token))
);

export const updateProduct = createAsyncThunk(
  "products/update",
  protectedCall(({ id, ...product }, token) => api.updateProduct(id, product, token))
);

export const deleteProduct = createAsyncThunk(
  "products/delete",
  protectedCall(async (id, token) => {
    await api.deleteProduct(id, token);
    return id;
  })
);

const writeThunks = [createProduct, updateProduct, deleteProduct];

const productsSlice = createSlice({
  name: "products",
  initialState: { items: [], status: "idle", error: null, saving: false, saveError: null },
  reducers: {
    clearSaveError(state) {
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.items = state.items.map((p) => (p._id === action.payload._id ? action.payload : p));
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p._id !== action.payload);
      })
      .addMatcher(isPending(...writeThunks), (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addMatcher(isFulfilled(...writeThunks), (state) => {
        state.saving = false;
      })
      .addMatcher(isRejected(...writeThunks), (state, action) => {
        state.saving = false;
        state.saveError = action.payload;
      });
  },
});

export const { clearSaveError } = productsSlice.actions;

// ---------- CART ----------

const cartSlice = createSlice({
  name: "cart",
  initialState: [],
  reducers: {
    // payload: a product id, or { id, qty } to add several at once
    addToCart(state, action) {
      const { id, qty = 1 } = typeof action.payload === "string" ? { id: action.payload } : action.payload;
      const found = state.find((item) => item.id === id);
      if (found) found.qty += qty;
      else state.push({ id, qty });
    },
    decreaseQty(state, action) {
      const found = state.find((item) => item.id === action.payload);
      if (found && found.qty > 1) found.qty -= 1;
      else return state.filter((item) => item.id !== action.payload);
    },
    removeFromCart: (state, action) => state.filter((item) => item.id !== action.payload),
    clearCart: () => [],
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => action.payload.cart)
      .addCase(deleteProduct.fulfilled, (state, action) =>
        state.filter((item) => item.id !== action.payload)
      );
  },
});

export const { addToCart, decreaseQty, removeFromCart, clearCart } = cartSlice.actions;

// ---------- FAVORITES (list of product ids) ----------

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: [],
  reducers: {
    toggleFavorite(state, action) {
      if (state.includes(action.payload)) return state.filter((id) => id !== action.payload);
      state.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => action.payload.favorites)
      .addCase(deleteProduct.fulfilled, (state, action) => state.filter((id) => id !== action.payload));
  },
});

export const { toggleFavorite } = favoritesSlice.actions;

// ---------- APP (is the saved data loaded?) ----------

const appSlice = createSlice({
  name: "app",
  initialState: { ready: false },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(restoreSession.fulfilled, (state) => {
      state.ready = true;
    });
    builder.addCase(restoreSession.rejected, (state) => {
      state.ready = true;
    });
  },
});

export const store = configureStore({
  reducer: {
    app: appSlice.reducer,
    products: productsSlice.reducer,
    auth: authSlice.reducer,
    cart: cartSlice.reducer,
    favorites: favoritesSlice.reducer,
  },
});

// Save the cart and the favorites on the phone every time they change
let saved = { cart: null, favorites: null };
store.subscribe(() => {
  const { app, cart, favorites } = store.getState();
  if (!app.ready) return; // do not overwrite the saved data before it is loaded
  if (cart !== saved.cart) {
    saved.cart = cart;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(cart)).catch(() => {});
  }
  if (favorites !== saved.favorites) {
    saved.favorites = favorites;
    AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)).catch(() => {});
  }
});
