import { NextResponse } from "next/server";
import { createHost, listHosts } from "@/lib/store";

export async function GET() {
  const hosts = await listHosts();
  return NextResponse.json({ hosts });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    type?: "local" | "remote-public";
    baseUrl?: string;
    description?: string;
  };

  if (!body.name || !body.type) {
    return NextResponse.json(
      { error: "name and type are required" },
      { status: 400 },
    );
  }

  const host = await createHost({
    name: body.name,
    type: body.type,
    baseUrl: body.baseUrl,
    description: body.description,
  });

  return NextResponse.json({ host }, { status: 201 });
}
