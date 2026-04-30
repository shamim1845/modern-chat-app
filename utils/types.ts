import { Models } from "react-native-appwrite";

interface ChatRoom extends Models.DefaultRow {
  // $id: string;
  // $createdAt: string;
  // $updatedAt: string;
  title: string;
  description: string;
}

interface Message extends Models.DefaultRow {
  // $id?: string;
  // $createdAt?: string;
  // $updatedAt?: string;
  // $collectionId?: string;
  // $databaseId?: string;
  // $permissions?: string[];
  content: string;
  senderId: string;
  senderName: string;
  senderPhoto: string;
  chatRoomId: string;
}

interface User extends Models.DefaultRow {
  // $id: string;
  // $createdAt: string;
  // $updatedAt: string;
  fullName: string;
  email: string;
  imageUrl: string;
}

export type { ChatRoom, Message, User };

