import Button from "@/components/Button";
import Text from "@/components/Text";
import { Gray } from "@/utils/colors";
import { SignedIn, SignedOut, useClerk } from "@clerk/clerk-expo";
import { Image } from "expo-image";
import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const profile = () => {
  const { signOut, user } = useClerk();
  const [loading, setLoading] = React.useState(false);

  const handleLogOut = async () => {
    setLoading(true);
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setLoading(false);
    }
  };

  console.log({ loading });

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <SignedOut>
        <Text>You are signed out</Text>
      </SignedOut>

      <SignedIn>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            gap: 20,
            padding: 16,
          }}
        >
          <Image
            source={{ uri: user?.imageUrl }}
            style={{ width: 100, height: 100, borderRadius: 99 }}
          />
          <Text
            style={{
              textAlign: "center",
              fontSize: 18,
              fontWeight: "500",
            }}
          >
            Hi, {user?.fullName}
          </Text>
          <Button
            onPress={handleLogOut}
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
            {loading ? (
              <Text style={{ color: "black", fontWeight: "500" }}>
                Signing out...
              </Text>
            ) : (
              <Text style={{ color: "black", fontWeight: "500" }}>
                Sign out
              </Text>
            )}
          </Button>
        </View>
      </SignedIn>
    </SafeAreaView>
  );
};

export default profile;

const styles = StyleSheet.create({});
