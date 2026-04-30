import Text from "@/components/Text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { appwriteConfig, client, db } from "@/utils/appwrite";
import { Gray, Primary } from "@/utils/colors";
import { ChatRoom, Message } from "@/utils/types";
import { useUser } from "@clerk/clerk-expo";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  TextInput,
  TouchableOpacity,
  View,
  type ScrollViewProps,
} from "react-native";
import { ID, Query } from "react-native-appwrite";
import {
  KeyboardChatScrollView,
  KeyboardGestureArea,
  KeyboardStickyView,
  type KeyboardChatScrollViewProps,
} from "react-native-keyboard-controller";
import { useSharedValue } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const MARGIN = 0;
const INPUT_HEIGHT = 42;

type Ref = React.ElementRef<typeof KeyboardChatScrollView>;

// Wrapper for virtualized lists
const ChatScrollView = forwardRef<
  Ref,
  ScrollViewProps & KeyboardChatScrollViewProps
>((props, ref) => {
  const { bottom } = useSafeAreaInsets();

  return (
    <KeyboardChatScrollView
      ref={ref}
      automaticallyAdjustContentInsets={false}
      contentInsetAdjustmentBehavior="never"
      keyboardDismissMode="interactive"
      offset={bottom - MARGIN}
      {...props}
    />
  );
});

const Chat = () => {
  const { chat: chatId } = useLocalSearchParams();
  const textInputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);
  const textRef = useRef("");
  const { bottom } = useSafeAreaInsets();
  const extraContentPadding = useSharedValue(0);

  if (!chatId) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Chat ID is missing.</Text>
      </View>
    );
  }

  const [messageContent, setMessageContent] = useState<string>("");
  const [isSending, setIsSending] = useState(false);
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const renderScrollComponent = useCallback(
    (props: ScrollViewProps) => (
      <ChatScrollView {...props} extraContentPadding={extraContentPadding} />
    ),
    [extraContentPadding],
  );

  const fetchChatRoom = async () => {
    try {
      const response = await db.getRow({
        databaseId: appwriteConfig.db,
        tableId: appwriteConfig.col.chatRooms,
        rowId: chatId as string,
      });
      setChatRoom(response as ChatRoom);
    } catch (error) {
      console.error("Error fetching chat room:", error);
    }
  };

  const fetchMessages = async ({ initialFetch = false }) => {
    if (messages.length === 0 && initialFetch) {
      setIsLoading(true);
    }

    try {
      const response = await db.listRows({
        databaseId: appwriteConfig.db,
        tableId: appwriteConfig.col.messages,
        queries: [
          Query.equal("chatRoomId", chatId as string),
          Query.orderDesc("$createdAt"),
          Query.limit(50),
        ],
      });

      setMessages(response.rows as Message[]);
    } catch (error) {
      console.error("Error fetching messages:", error);
      setError("Failed to fetch Messages.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch messages when the component mounts
  useEffect(() => {
    fetchMessages({ initialFetch: true });
    fetchChatRoom();
  }, []);

  // Subscribe to real-time updates for new messages in this chat room
  useEffect(() => {
    const channel = `databases.${appwriteConfig.db}.collections.${appwriteConfig.col.chatRooms}.documents.${chatId}`;

    const unsubscribe = client.subscribe(channel, (response) => {
      const eventType = response.events[0];
      const payload = response.payload as Message;

      if (eventType.includes("update") && payload.$id === chatId) {
        fetchMessages({ initialFetch: false });
      }
    });

    return () => {
      unsubscribe();
    };
  }, [chatId]);

  const { user } = useUser();
  const isDissabled = !textRef.current.trim() || isSending;

  const handleSendMessage = useCallback(async () => {
    const text = textRef.current.trim();
    if (!text || isSending) return;

    setIsSending(true);
    try {
      const response = await db.createRow({
        databaseId: appwriteConfig.db,
        tableId: appwriteConfig.col.messages,
        rowId: ID.unique(),
        data: {
          content: text,
          senderId: user?.id || "unknown",
          senderName: user?.fullName || "Anonymous User",
          senderPhoto: user?.imageUrl || "",
          chatRoomId: chatId,
        },
      });

      if (response) {
        textInputRef.current?.clear();
        textRef.current = "";
        setMessageContent("");

        // Update the chat room's updatedAt to trigger real-time updates for the chat room list
        await db.updateRow({
          databaseId: appwriteConfig.db,
          tableId: appwriteConfig.col.chatRooms,
          rowId: chatId as string,
          data: {
            $updatedAt: new Date().toISOString(),
          },
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSending(false);
    }
  }, [isSending, user, chatId]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => <LegendItem item={item} />,
    [],
  );

  const renderListEmptyComponent = () => {
    if (isLoading) {
      return (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color={Primary} />
        </View>
      );
    }
    if (error) {
      return (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text>Error: {error}</Text>
        </View>
      );
    }
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>No messages found.</Text>
      </View>
    );
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: chatRoom ? chatRoom.title : "",
          headerTitleAlign: "center",
        }}
      />

      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <KeyboardGestureArea
          interpolator="ios"
          offset={INPUT_HEIGHT}
          style={{ flex: 1 }}
          textInputNativeID="chat-input"
        >
          <FlatList
            ref={flatListRef}
            style={{ flex: 1 }}
            data={messages}
            inverted={messages.length > 0}
            contentContainerStyle={{
              paddingTop: INPUT_HEIGHT + MARGIN,
              minHeight: "100%",
              paddingHorizontal: 10,
              gap: 10,
              paddingBottom: 20,
            }}
            keyExtractor={(item) => item.$id}
            renderItem={renderMessage}
            renderScrollComponent={renderScrollComponent}
            ListEmptyComponent={renderListEmptyComponent}
            scrollEnabled={true}
            maintainVisibleContentPosition={{
              minIndexForVisible: 0,
              autoscrollToTopThreshold: 10,
            }}
          />
        </KeyboardGestureArea>

        {/* Input field for sending new messages */}
        <KeyboardStickyView
          offset={{ opened: bottom - MARGIN }}
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingVertical: 12,
            gap: 12,
            backgroundColor: "#0a0a0a",
          }}
        >
          <TextInput
            ref={textInputRef}
            nativeID="chat-input"
            multiline
            placeholder="Message..."
            placeholderTextColor={Gray}
            style={{
              color: "white",
              flex: 1,
              borderColor: Primary,
              borderWidth: 1,
              borderRadius: 10,
              paddingHorizontal: 10,
              minHeight: INPUT_HEIGHT,
              maxHeight: 100,
            }}
            value={messageContent}
            onChangeText={(text) => {
              textRef.current = text;
              setMessageContent(text);
            }}
          />
          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={isDissabled}
            style={{
              padding: 8,
            }}
          >
            <IconSymbol
              name="paperplane"
              color={isDissabled ? Gray : Primary}
              size={28}
            />
          </TouchableOpacity>
        </KeyboardStickyView>
      </SafeAreaView>
    </>
  );
};

export default Chat;

function LegendItem({ item }: { item: Message }) {
  const { user } = useUser();
  const isOwnMessage = item.senderId === user?.id;
  return (
    <View
      style={{
        backgroundColor: isOwnMessage ? Primary : Gray,
        alignSelf: isOwnMessage ? "flex-end" : "flex-start",
        padding: 10,
        borderRadius: 10,
        maxWidth: "80%",
        gap: 6,
      }}
    >
      <Text style={{ color: "white", flexWrap: "wrap" }}>{item.content}</Text>

      {!isOwnMessage && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 4,
          }}
        >
          <View
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: "white",
              overflow: "hidden",
            }}
          >
            <Image
              source={{ uri: item.senderPhoto }}
              style={{ width: "100%", height: "100%" }}
            />
          </View>
          <Text style={{ fontSize: 10, color: "white", fontWeight: "600" }}>
            {item.senderName}
          </Text>
        </View>
      )}
    </View>
  );
}
