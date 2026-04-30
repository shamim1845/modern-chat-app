import { IconSymbol } from "@/components/ui/icon-symbol";
import { useUser } from "@clerk/clerk-expo";
import { Image } from "expo-image";
import { Link, Redirect, Stack } from "expo-router";

export default function RootLayout() {
  const { isSignedIn, user } = useUser();

  if (!isSignedIn) {
    return <Redirect href="/(auth)" />;
  }

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Chat Rooms",
          headerTitleAlign: "center",
          headerLeft: () => (
            <Link href="/profile">
              <Image
                source={{ uri: user?.imageUrl }}
                style={{ width: 30, height: 30, borderRadius: 15 }}
              />
            </Link>
          ),
          headerRight: () => (
            <Link href="/new-room">
              <IconSymbol name="plus" />
            </Link>
          ),
        }}
      />
      <Stack.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitleAlign: "center",
          presentation: "modal",
          headerLeft: () => (
            <Link href="/">
              <IconSymbol name="chevron.left" />
            </Link>
          ),
        }}
      />
      <Stack.Screen
        name="new-room"
        options={{
          title: "New Chat Room",
          headerTitleAlign: "center",
          presentation: "modal",
          headerLeft: () => (
            <Link href="/">
              <IconSymbol name="chevron.left" />
            </Link>
          ),
        }}
      />
      <Stack.Screen
        name="[chat]"
        options={{ title: "", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="settings/[chat]"
        options={{
          title: "Chat Settings",
          headerTitleAlign: "center",
          presentation: "modal",
        }}
      />
    </Stack>
  );
}
