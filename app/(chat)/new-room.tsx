import Input from "@/components/Input";
import { appwriteConfig, db } from "@/utils/appwrite";
import { Gray, Primary } from "@/utils/colors";
import { Stack, useRouter } from "expo-router";
import React from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { ID } from "react-native-appwrite";

const NewRoom = () => {
  const [roomName, setRoomName] = React.useState("");
  const [roomDescription, setRoomDescription] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);

  const router = useRouter();

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return;
    setIsCreating(true);

    try {
      const response = await db.createRow({
        databaseId: appwriteConfig.db,
        tableId: appwriteConfig.col.chatRooms,
        rowId: ID.unique(),
        data: {
          title: roomName,
          description: roomDescription,
        },
      });

      console.log({ response });

      if (response) {
        setRoomName("");
        setRoomDescription("");

        router.replace({
          pathname: "/(chat)/[chat]",
          params: {
            chat: response.$id,
          },
        });
      }
    } catch (error) {
      console.error("Error creating chat room:", error);
      Alert.alert("Error", "Failed to create chat room. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const isDissabled = isCreating || !roomName.trim();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <TouchableOpacity
              style={{
                backgroundColor: isDissabled ? Gray : Primary,
                paddingHorizontal: 8,
                paddingVertical: 6,
                borderRadius: 6,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={handleCreateRoom}
              disabled={isDissabled}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "600",
                  fontSize: 12,
                }}
              >
                {isCreating ? "Creating..." : "Create"}
              </Text>
            </TouchableOpacity>
          ),
        }}
      />

      <View style={{ gap: 16, padding: 16 }}>
        <Input
          placeholder="Room Name"
          value={roomName}
          onChangeText={setRoomName}
          maxLength={200}
        />
        <Input
          placeholder="Room Description"
          value={roomDescription}
          onChangeText={setRoomDescription}
          maxLength={500}
          style={{ height: 100 }}
          textAlignVertical="top"
          multiline
        />
      </View>
    </>
  );
};

export default NewRoom;
