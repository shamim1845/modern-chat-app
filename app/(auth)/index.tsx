import Button from "@/components/Button";
import { Gray } from "@/utils/colors";
import { isClerkAPIResponseError, useSSO } from "@clerk/clerk-expo";
import { ClerkAPIError } from "@clerk/types";
import { Text } from "@react-navigation/elements";
import * as AuthSession from "expo-auth-session";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const { startSSOFlow } = useSSO();
  const [loading, setLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<ClerkAPIError[]>([]);

  const handleSignInWithGoogle = async () => {
    setLoading(true);
    setErrors([]);

    try {
      const result = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: AuthSession.makeRedirectUri({
          scheme: "modernchatapp", // IMPORTANT
          path: "redirect",
        }),
      });

      const { createdSessionId, setActive } = result;

      if (createdSessionId) {
        await setActive!({ session: createdSessionId });
        return;
      }

      console.log("SSO flow incomplete:", result);
    } catch (error) {
      if (isClerkAPIResponseError(error)) {
        console.log(error.errors);
        setErrors(error.errors);
      } else {
        console.error("Unexpected error:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
      }}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 30,
          padding: 16,
        }}
      >
        {/* App Title and Logo */}
        <View
          style={{
            gap: 10,
            alignItems: "center",
          }}
        >
          <Image
            source={require("@/assets/icon/icon_1024x1024.png")}
            style={{ width: 100, height: 100 }}
          />
          <Text style={{ fontSize: 32, fontWeight: "bold" }}>
            Modern Chat App
          </Text>
          <Text>The best chat app ever!</Text>

          {errors?.map((error, index) => (
            <Text key={index} style={{ color: "red" }}>
              {error.message}
            </Text>
          ))}
        </View>

        {/* SSO */}
        <View style={{ width: "100%", gap: 16 }}>
          {/* Sign in Options */}
          <Button
            onPress={handleSignInWithGoogle}
            style={{
              flexDirection: "row",
              gap: 10,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
              backgroundColor: !loading ? "white" : Gray,
            }}
            disabled={loading}
          >
            <Image
              source={require("@/assets/images/google.png")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={{ color: "black", fontWeight: "500" }}>
              {loading ? "Signing In..." : "Sign in with Google"}
            </Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
