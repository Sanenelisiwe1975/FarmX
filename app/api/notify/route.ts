import { sendFrameNotification } from "@/lib/notification-client";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fid, notification } = body;

    const result = await sendFrameNotification({
      fid,
      title: notification.title,
      body: notification.body,
    });

    if (result.state === "error") {
      return NextResponse.json({ error: result.message || "Unknown error occurred.", details: result.error }, { status: 400 });
    }
    if (result.state === "no_token") {
      return NextResponse.json({ error: "No token found for user.", details: result.message }, { status: 404 });
    }
    if (result.state === "rate_limit") {
      return NextResponse.json({ error: "Notification rate limited.", details: result.message }, { status: 429 });
    }
    return NextResponse.json({ message: result.message }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to process notification request.", details: error }, { status: 500 });
  }
}