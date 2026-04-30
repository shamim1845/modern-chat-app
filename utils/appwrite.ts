import { Client, TablesDB } from "react-native-appwrite";

if (!process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID) {
  throw new Error(
    "Missing EXPO_PUBLIC_APPWRITE_PROJECT_ID in environment variables",
  );
}

const appwriteConfig = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
  platform: "com.samim1845.modernchatapp",
  db: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!,
  col: {
    chatRooms: "chat-rooms",
    messages: "messages",
  },
};

const client = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId)
  .setPlatform(appwriteConfig.platform);

const db = new TablesDB(client);

export { appwriteConfig, client, db };

