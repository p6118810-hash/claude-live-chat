"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type HostRecord = {
  id: string;
  name: string;
  type: "local" | "remote-public";
  baseUrl?: string;
  description?: string;
  status: "online" | "offline" | "mock";
  createdAt: string;
};

type RoomRecord = {
  id: string;
  hostId: string;
  name: string;
  visibility: "private" | "public";
  joined: boolean;
  description?: string;
  createdAt: string;
};

function hostTypeLabel(type: HostRecord["type"]) {
  return type === "local" ? "本地主机" : "远程公共主机";
}

function roomVisibilityLabel(visibility: RoomRecord["visibility"]) {
  return visibility === "public" ? "公共聊天室" : "私有聊天室";
}

export default function HomePage() {
  const [hosts, setHosts] = useState<HostRecord[]>([]);
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [hostForm, setHostForm] = useState({
    name: "",
    type: "local" as HostRecord["type"],
    baseUrl: "",
    description: "",
  });
  const [roomForm, setRoomForm] = useState({
    hostId: "",
    name: "",
    visibility: "private" as RoomRecord["visibility"],
    description: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const [hostsRes, roomsRes] = await Promise.all([
      fetch("/api/hosts", { cache: "no-store" }),
      fetch("/api/rooms", { cache: "no-store" }),
    ]);
    const hostsJson = await hostsRes.json();
    const roomsJson = await roomsRes.json();
    const nextHosts = (hostsJson.hosts ?? []) as HostRecord[];
    const nextRooms = (roomsJson.rooms ?? []) as RoomRecord[];
    setHosts(nextHosts);
    setRooms(nextRooms);
    setRoomForm((prev) => ({
      ...prev,
      hostId: prev.hostId || nextHosts[0]?.id || "",
    }));
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const joinedRooms = useMemo(
    () => rooms.filter((room) => room.joined),
    [rooms],
  );
  const publicRooms = useMemo(
    () => rooms.filter((room) => room.visibility === "public"),
    [rooms],
  );

  async function submitHost() {
    await fetch("/api/hosts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hostForm),
    });
    setHostForm({ name: "", type: "local", baseUrl: "", description: "" });
    await loadData();
  }

  async function submitRoom() {
    await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(roomForm),
    });
    setRoomForm((prev) => ({
      ...prev,
      name: "",
      description: "",
    }));
    await loadData();
  }

  async function joinPublicRoom(roomId: string) {
    await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "join", roomId }),
    });
    await loadData();
  }

  return (
    <main style={{ padding: 24, fontFamily: "Arial, sans-serif" }}>
      <section style={{ marginBottom: 24 }}>
        <h1 style={{ marginBottom: 8 }}>claude-live-chat</h1>
        <p style={{ color: "#555", maxWidth: 960 }}>
          面向 Claude / Agent 场景的实时聊天 MVP。第一版支持本地主机创建、接入远程公共主机、创建聊天室、加入公共聊天室，以及通过轮询实现准实时消息刷新。后续将在这里接入 marketplace / skills / MCP。
        </p>
      </section>

      {loading ? <p>加载中...</p> : null}

      <section style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24, alignItems: "start" }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h2>主机列表</h2>
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {hosts.map((host) => (
              <div key={host.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong>{host.name}</strong>
                  <span>{hostTypeLabel(host.type)} · {host.status}</span>
                </div>
                {host.description ? <p style={{ marginTop: 8 }}>{host.description}</p> : null}
                {host.baseUrl ? <p style={{ color: "#666" }}>入口：{host.baseUrl}</p> : null}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, display: "grid", gap: 8 }}>
            <h3>新增主机</h3>
            <input placeholder="主机名称" value={hostForm.name} onChange={(e) => setHostForm((prev) => ({ ...prev, name: e.target.value }))} />
            <select value={hostForm.type} onChange={(e) => setHostForm((prev) => ({ ...prev, type: e.target.value as HostRecord["type"] }))}>
              <option value="local">本地主机</option>
              <option value="remote-public">远程公共主机</option>
            </select>
            <input placeholder="远程主机 URL（可选）" value={hostForm.baseUrl} onChange={(e) => setHostForm((prev) => ({ ...prev, baseUrl: e.target.value }))} />
            <textarea placeholder="说明" value={hostForm.description} onChange={(e) => setHostForm((prev) => ({ ...prev, description: e.target.value }))} />
            <button onClick={() => void submitHost()}>创建 / 接入主机</button>
          </div>
        </div>

        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h2>Claude 接入预留</h2>
          <ul style={{ lineHeight: 1.8, color: "#555" }}>
            <li>Marketplace：后续提供消息查看与会话接入入口</li>
            <li>Skills：后续提供聊天室技能调用与事件消费接口</li>
            <li>MCP：后续提供 host / room / message feed 的统一资源抽象</li>
          </ul>
          <p style={{ marginTop: 12 }}>
            当前 MVP 不直接接入这些能力，但页面和文档已为未来扩展预留。
          </p>
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 24 }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h2>聊天室</h2>
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {joinedRooms.map((room) => (
              <div key={room.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{room.name}</strong>
                  <span>{roomVisibilityLabel(room.visibility)}</span>
                </div>
                {room.description ? <p style={{ marginTop: 8 }}>{room.description}</p> : null}
                <Link href={`/chat/${room.id}`} style={{ marginTop: 8, display: "inline-block" }}>
                  进入聊天室
                </Link>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, display: "grid", gap: 8 }}>
            <h3>创建聊天室</h3>
            <select value={roomForm.hostId} onChange={(e) => setRoomForm((prev) => ({ ...prev, hostId: e.target.value }))}>
              {hosts.map((host) => (
                <option key={host.id} value={host.id}>{host.name}</option>
              ))}
            </select>
            <input placeholder="聊天室名称" value={roomForm.name} onChange={(e) => setRoomForm((prev) => ({ ...prev, name: e.target.value }))} />
            <select value={roomForm.visibility} onChange={(e) => setRoomForm((prev) => ({ ...prev, visibility: e.target.value as RoomRecord["visibility"] }))}>
              <option value="private">私有聊天室</option>
              <option value="public">公共聊天室</option>
            </select>
            <textarea placeholder="聊天室说明" value={roomForm.description} onChange={(e) => setRoomForm((prev) => ({ ...prev, description: e.target.value }))} />
            <button onClick={() => void submitRoom()}>创建聊天室</button>
          </div>
        </div>

        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h2>公共聊天室</h2>
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {publicRooms.map((room) => (
              <div key={room.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{room.name}</strong>
                  <span>{room.joined ? "已加入" : "未加入"}</span>
                </div>
                {room.description ? <p style={{ marginTop: 8 }}>{room.description}</p> : null}
                {room.joined ? (
                  <Link href={`/chat/${room.id}`}>进入聊天室</Link>
                ) : (
                  <button onClick={() => void joinPublicRoom(room.id)}>加入公共聊天室</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
