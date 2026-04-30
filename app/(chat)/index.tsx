import Text from "@/components/Text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { appwriteConfig, db } from "@/utils/appwrite";
import { Gray, Secondary } from "@/utils/colors";
import { ChatRoom } from "@/utils/types";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchChatRooms = async () => {
    setRefreshing(true);
    try {
      const response = await db.listRows({
        databaseId: appwriteConfig.db,
        tableId: appwriteConfig.col.chatRooms,
      });

      console.log(JSON.stringify(response, null, 2));
      setChatRooms(response.rows as ChatRoom[]);
    } catch (error) {
      console.error("Error fetching chat rooms:", error);
      setError("Failed to fetch chat rooms.");
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch chat rooms when the component mounts
  useEffect(() => {
    fetchChatRooms();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <FlatList
        data={chatRooms}
        keyExtractor={(item) => item.$id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchChatRooms()}
          />
        }
        renderItem={({ item }) => (
          <Link
            href={{
              pathname: "/(chat)/[chat]",
              params: {
                chat: item.$id,
              },
            }}
          >
            <View
              style={{
                gap: 6,
                padding: 16,
                width: "100%",
                borderRadius: 16,
                alignItems: "center",
                flexDirection: "row",
                backgroundColor: Secondary,
                justifyContent: "space-between",
              }}
            >
              <ItemTitleAndDescription
                title={item.title}
                description={item.description}
              />
              <IconSymbol name="chevron.right" color={Gray} />
            </View>
          </Link>
        )}
        ListEmptyComponent={() => (
          <>
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text>No chat rooms found.</Text>
            </View>
          </>
        )}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          minHeight: "100%",
        }}
      />
    </SafeAreaView>
  );
}

function ItemTitle({ title }: { title: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
      }}
    >
      <Text style={{ fontSize: 17, fontWeight: "bold" }}>{title}</Text>
    </View>
  );
}

function ItemTitleAndDescription({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <View
      style={{
        gap: 4,
      }}
    >
      <ItemTitle title={title} />
      <Text style={{ fontSize: 13, color: Gray }}>{description}</Text>
    </View>
  );
}
