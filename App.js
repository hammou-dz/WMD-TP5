import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { Provider, useDispatch } from "react-redux";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { store, restoreSession } from "./src/store";
import { colors } from "./src/theme";
import ProductsScreen from "./src/screens/ProductsScreen";
import ProductDetailsScreen from "./src/screens/ProductDetailsScreen";
import CartScreen from "./src/screens/CartScreen";
import LoginScreen from "./src/screens/LoginScreen";
import ProductFormScreen from "./src/screens/ProductFormScreen";

const Stack = createNativeStackNavigator();

function Navigation() {
  const dispatch = useDispatch();

  // keep the user logged in if a valid token is saved on the phone
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Stack.Screen name="Products" component={ProductsScreen} options={{ title: "General Links" }} />
        <Stack.Screen name="Details" component={ProductDetailsScreen} options={{ title: "Product details" }} />
        <Stack.Screen name="Cart" component={CartScreen} options={{ title: "My cart" }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Account" }} />
        <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ title: "Product" }} />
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
