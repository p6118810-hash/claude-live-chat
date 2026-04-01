"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type MessageRecord = {
  id: string;
  roomId: string;
  sender: string;
  role: "user" | "system" | "agent";
  content: string;
  createdAt: string;
};

const roleLabel: Record<MessageRecord["role"], string> = {
  user: "用户",
  system: "系统",
  agent: "Claude/Agent",
};

export default function ChatPage({ params }: { params: Promise<{ roomId: string }> }) {
  const [roomId, setRoomId] = useState("");
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void params.then((value) => setRoomId(value.roomId));
  }, [params]);

  const loadMessages = useCallback(async (currentRoomId: string) => {
    const response = await fetch(`/api/messages?roomId=${currentRoomId}`, {
      cache: "no-store",
    });
    const json = await response.json();
    setMessages(json.messages ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!roomId) return;
    const timer = setTimeout(() => {
      void loadMessages(roomId);
    }, 0);
    const interval = setInterval(() => {
      void loadMessages(roomId);
    }, 3000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [loadMessages, roomId]);

  const latestUpdatedAt = useMemo(
    () => messages[messages.length - 1]?.createdAt,
    [messages],
  );

  async function sendMessage() {
    if (!roomId || !content.trim()) return;
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId,
        sender: "当前用户",
        role: "user",
        content,
      }),
    });
    setContent("");
    await loadMessages(roomId);
  }

  return (
    <main style={{ padding: 24, fontFamily: "Arial, sans-serif", maxWidth: 960, margin: "0 auto" }}>
      <header style={{ marginBottom: 16 }}>
        <Link href="/">← 返回首页</Link>
        <h1 style={{ marginTop: 12 }}>聊天室：{roomId || "加载中"}</h1>
        <p style={{ color: "#666" }}>
          当前使用轮询机制（3 秒）刷新消息，兼容 Vercel 免费版部署约束。
        </p>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, minHeight: 500 }}>
          <h2>消息流</h2>
          <p style={{ color: "#666" }}>最近更新时间：{latestUpdatedAt ?? "暂无消息"}</p>
          {loading ? <p>加载中...</p> : null}
          <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
            {messages.map((message) => (
              <div key={message.id} style={{ border: "1px solid #eee", borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong>{message.sender}</strong>
                  <span>{roleLabel[message.role]} · {new Date(message.createdAt).toLocaleString()}</span>
                </div>
                <p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{message.content}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
            <textarea
              placeholder="输入一条消息..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={4}
            />
            <button onClick={() => void sendMessage()}>发送消息</button>
          </div>
        </div>

        <aside style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h2>Claude 接入预留</h2>
          <ul style={{ lineHeight: 1.8, color: "#555" }}>
            <li>Marketplace：未来支持对���间消息的可视化接入</li>
            <li>Skills：未来支持将聊天室封装为 Claude 可调用技能</li>
            <li>MCP：未来支持按 host / room / message 暴露资源和操作</li>
          </ul>
          <p style={{ marginTop: 12, color: "#666" }}>
            MVP 暂不直接打通 Claude 消息消费，仅提供页面与接口抽象预留。
          </p>
        </aside>
      </section>
    </main>
  );
}
