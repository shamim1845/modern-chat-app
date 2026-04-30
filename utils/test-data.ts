import { ChatRoom } from "./types";

export const chatRooms: ChatRoom[] = [
  {
    id: "100001",
    title: "General Chat",
    description: "A place for general discussions",
    createdAt: new Date("2024-01-01T10:00:00Z"),
    updatedAt: new Date("2024-01-01T10:00:00Z"),
  },
  {
    id: "100002",
    title: "Tech Talk",
    description: "Discuss the latest in technology",
    createdAt: new Date("2024-01-02T12:00:00Z"),
    updatedAt: new Date("2024-01-02T12:00:00Z"),
  },
];
