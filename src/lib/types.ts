export type HostType = "local" | "remote-public";

export type HostRecord = {
  id: string;
  name: string;
  type: HostType;
  baseUrl?: string;
  description?: string;
  status: "online" | "offline" | "mock";
  createdAt: string;
};

export type RoomVisibility = "private" | "public";

export type RoomRecord = {
  id: string;
  hostId: string;
  name: string;
  visibility: RoomVisibility;
  joined: boolean;
  description?: string;
  createdAt: string;
};

export type MessageRole = "user" | "system" | "agent";

export type MessageRecord = {
  id: string;
  roomId: string;
  sender: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type AppData = {
  hosts: HostRecord[];
  rooms: RoomRecord[];
  messages: MessageRecord[];
};
