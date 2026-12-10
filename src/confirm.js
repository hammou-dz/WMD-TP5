import { Alert, Platform } from "react-native";

// Asks "are you sure?" and returns true / false.
// Alert.alert works on Android, window.confirm is used on the web version.
export default function confirm(title, message, okText = "Delete") {
  if (Platform.OS === "web") return Promise.resolve(window.confirm(`${title}\n${message}`));
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
      { text: okText, style: "destructive", onPress: () => resolve(true) },
    ]);
  });
}
