import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { Provider, useDispatch, useSelector } from "react-redux";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { store, restoreSession, fetchProducts } from "./src/store";
import { colors } from "./src/theme";
import HomeScreen from "./src/screens/HomeScreen";
import ShopScreen from "./src/screens/ShopScreen";
import FavoritesScreen from "./src/screens/FavoritesScreen";
import CartScreen from "./src/screens/CartScreen";
import AccountScreen from "./src/screens/AccountScreen";
import ProductDetailsScreen from "./src/screens/ProductDetailsScreen";
import LoginScreen from "./src/screens/LoginScreen";
import ProductFormScreen from "./src/screens/ProductFormScreen";
import CreditsScreen from "./src/screens/CreditsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.bg } };

const tabIcons = {
  Home: "home",
  Shop: "grid",
  Favorites: "heart",
  Cart: "cart",
  Account: "person",
};

// The 5 tabs at the bottom of the screen
function Tabs() {
  const cartCount = useSelector((state) => state.cart.reduce((sum, item) => sum + item.qty, 0));
  const favCount = useSelector((state) => state.favorites.length);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: "800" },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontWeight: "600", fontSize: 11 },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? tabIcons[route.name] : tabIcons[route.name] + "-outline"} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Shop" component={ShopScreen} options={{ title: "All products", tabBarLabel: "Shop" }} />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{ title: "My favorites", tabBarLabel: "Favorites", tabBarBadge: favCount || undefined, tabBarBadgeStyle: { backgroundColor: colors.danger } }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: "My cart", tabBarLabel: "Cart", tabBarBadge: cartCount || undefined, tabBarBadgeStyle: { backgroundColor: colors.accent } }}
      />
      <Tab.Screen name="Account" component={AccountScreen} options={{ title: "My account", tabBarLabel: "Account" }} />
    </Tab.Navigator>
  );
}

function Navigation() {
  const dispatch = useDispatch();

  // when the app starts: read the saved login, cart and favorites, and load the products
  useEffect(() => {
    dispatch(restoreSession());
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: "800" },
        }}
      >
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Details" component={ProductDetailsScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "", headerShadowVisible: false, presentation: "modal" }} />
        <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ title: "Product" }} />
        <Stack.Screen name="Credits" component={CreditsScreen} options={{ title: "About" }} />
      </Stack.Navigator>
      <StatusBar style="light" />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Navigation />
    </Provider>
  );
}
