import { TokenCache } from "@clerk/clerk-expo";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const createTokenCache = (): TokenCache => {
  return {
    getToken: async (key: string) => {
      try {
        const token = await SecureStore.getItemAsync(key);
        return token || null;
      } catch (error) {
        console.error("Error getting token from cache:", error);
        return null;
      }
    },
    saveToken: async (key: string, value: string) => {
      try {
        return await SecureStore.setItemAsync(key, value);
      } catch (error) {
        console.error("Error setting token in cache:", error);
      }
    },
  };
};

export const tokenCache = Platform.select({
  native: createTokenCache(),
  default: {
    getToken: async () => null,
    saveToken: async () => undefined,
  },
});
