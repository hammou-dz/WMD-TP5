import {
  configureStore, createSlice, createAsyncThunk, isPending, isFulfilled, isRejected,
} from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "./api";

// Global state:
// {
//   products: { items, status: "idle" | "loading" | "succeeded" | "failed", error, saving, saveError },
//   auth:     { token, user: { id, email }, status, error },
//   cart:     [ { id: "<MongoDB _id>", qty } ]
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

// When the app starts: get the token saved on the phone (AsyncStorage = localStorage of the phone)
export const restoreSession = createAsyncThunk("auth/restore", async () => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  const user = token ? decodeToken(token) : null;
  if (token && !user) await AsyncStorage.removeItem(TOKEN_KEY);
  return user ? { token, user } : null;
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
        if (action.payload) {
          state.token = action.payload.token;
          state.user = action.payload.user;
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
    addToCart(state, action) {
      const found = state.find((item) => item.id === action.payload);
      if (found) found.qty += 1;
      else state.push({ id: action.payload, qty: 1 });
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
    builder.addCase(deleteProduct.fulfilled, (state, action) =>
      state.filter((item) => item.id !== action.payload)
    );
  },
});

export const { addToCart, decreaseQty, removeFromCart, clearCart } = cartSlice.actions;

export const store = configureStore({
  reducer: {
    products: productsSlice.reducer,
    auth: authSlice.reducer,
    cart: cartSlice.reducer,
  },
});
