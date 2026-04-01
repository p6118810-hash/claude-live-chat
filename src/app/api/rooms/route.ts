import { NextResponse } from "next/server";
import { createRoom, joinRoom, listRooms } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hostId = searchParams.get("hostId") ?? undefined;
  const rooms = await listRooms(hostId);
  return NextResponse.json({ rooms });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    hostId?: string;
    name?: string;
    visibility?: "private" | "public";
    description?: string;
    action?: "join";
    roomId?: string;
  };

  if (body.action === "join") {
    if (!body.roomId) {
      return NextResponse.json({ error: "roomId is required" }, { status: 400 });
    }
    const room = await joinRoom(body.roomId);
    if (!room) {
      return NextResponse.json({ error: "room not found" }, { status: 404 });
    }
    return NextResponse.json({ room });
  }

  if (!body.hostId || !body.name || !body.visibility) {
    return NextResponse.json(
      { error: "hostId, name and visibility are required" },
      { status: 400 },
    );
  }

  const room = await createRoom({
    hostId: body.hostId,
    name: body.name,
    visibility: body.visibility,
    description: body.description,
  });

  return NextResponse.json({ room }, { status: 201 });
}
