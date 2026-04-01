import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { AppData, HostRecord, MessageRecord, RoomRecord } from "./types";

const DATA_DIR = join(process.cwd(), ".data");
const DATA_FILE = join(DATA_DIR, "store.json");

const seedData: AppData = {
  hosts: [
    {
      id: "host-local-1",
      name: "本地主机",
      type: "local",
      description: "当前浏览器中的本地聊天主机",
      status: "online",
      createdAt: new Date().toISOString(),
    },
    {
      id: "host-public-1",
      name: "公共主机示例",
      type: "remote-public",
      baseUrl: "https://public-host.example.com",
      description: "用于演示加入远程公共聊天室的入口",
      status: "mock",
      createdAt: new Date().toISOString(),
    },
  ],
  rooms: [
    {
      id: "room-local-general",
      hostId: "host-local-1",
      name: "本��大厅",
      visibility: "private",
      joined: true,
      description: "默认本地聊天室",
      createdAt: new Date().toISOString(),
    },
    {
      id: "room-public-square",
      hostId: "host-public-1",
      name: "公共广场",
      visibility: "public",
      joined: false,
      description: "示例公共聊天室，可加入",
      createdAt: new Date().toISOString(),
    },
  ],
  messages: [
    {
      id: "msg-welcome-1",
      roomId: "room-local-general",
      sender: "system",
      role: "system",
      content: "欢迎来到 claude-live-chat MVP。",
      createdAt: new Date().toISOString(),
    },
    {
      id: "msg-welcome-2",
      roomId: "room-local-general",
      sender: "agent",
      role: "agent",
      content: "后续这里会接入 marketplace / skills / MCP 的 Claude 能力。",
      createdAt: new Date().toISOString(),
    },
  ],
};

async function ensureStore(): Promise<void> {
  await mkdir(dirname(DATA_FILE), { recursive: true });
  try {
    await readFile(DATA_FILE, "utf8");
  } catch {
    await writeFile(DATA_FILE, JSON.stringify(seedData, null, 2), "utf8");
  }
}

export async function readStore(): Promise<AppData> {
  await ensureStore();
  const raw = await readFile(DATA_FILE, "utf8");
  return JSON.parse(raw) as AppData;
}

export async function writeStore(data: AppData): Promise<void> {
  await ensureStore();
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function listHosts(): Promise<HostRecord[]> {
  const data = await readStore();
  return data.hosts;
}

export async function createHost(input: {
  name: string;
  type: HostRecord["type"];
  baseUrl?: string;
  description?: string;
}): Promise<HostRecord> {
  const data = await readStore();
  const host: HostRecord = {
    id: randomUUID(),
    name: input.name,
    type: input.type,
    baseUrl: input.baseUrl,
    description: input.description,
    status: input.type === "local" ? "online" : "mock",
    createdAt: new Date().toISOString(),
  };
  data.hosts.unshift(host);
  await writeStore(data);
  return host;
}

export async function listRooms(hostId?: string): Promise<RoomRecord[]> {
  const data = await readStore();
  return hostId ? data.rooms.filter((room) => room.hostId === hostId) : data.rooms;
}

export async function createRoom(input: {
  hostId: string;
  name: string;
  visibility: RoomRecord["visibility"];
  description?: string;
}): Promise<RoomRecord> {
  const data = await readStore();
  const room: RoomRecord = {
    id: randomUUID(),
    hostId: input.hostId,
    name: input.name,
    visibility: input.visibility,
    joined: true,
    description: input.description,
    createdAt: new Date().toISOString(),
  };
  data.rooms.unshift(room);
  await writeStore(data);
  return room;
}

export async function joinRoom(roomId: string): Promise<RoomRecord | null> {
  const data = await readStore();
  const room = data.rooms.find((item) => item.id === roomId);
  if (!room) return null;
  room.joined = true;
  await writeStore(data);
  return room;
}

export async function listMessages(roomId: string, after?: string): Promise<MessageRecord[]> {
  const data = await readStore();
  const messages = data.messages
    .filter((message) => message.roomId === roomId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!after) return messages;
  return messages.filter((message) => message.createdAt > after);
}

export async function createMessage(input: {
  roomId: string;
  sender: string;
  role: MessageRecord["role"];
  content: string;
}): Promise<MessageRecord> {
  const data = await readStore();
  const message: MessageRecord = {
    id: randomUUID(),
    roomId: input.roomId,
    sender: input.sender,
    role: input.role,
    content: input.content,
    createdAt: new Date().toISOString(),
  };
  data.messages.push(message);
  await writeStore(data);
  return message;
}
