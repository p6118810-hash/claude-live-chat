import { NextResponse } from "next/server";
import { createMessage, listMessages } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId");
  const after = searchParams.get("after") ?? undefined;

  if (!roomId) {
    return NextResponse.json({ error: "roomId is required" }, { status: 400 });
  }

  const messages = await listMessages(roomId, after);
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    roomId?: string;
    sender?: string;
    role?: "user" | "system" | "agent";
    content?: string;
  };

  if (!body.roomId || !body.sender || !body.role || !body.content) {
    return NextResponse.json(
      { error: "roomId, sender, role and content are required" },
      { status: 400 },
    );
  }

  const message = await createMessage({
    roomId: body.roomId,
    sender: body.sender,
    role: body.role,
    content: body.content,
  });

  return NextResponse.json({ message }, { status: 201 });
}
