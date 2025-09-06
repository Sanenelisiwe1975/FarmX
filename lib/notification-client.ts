import {
  type SendNotificationRequest,
  sendNotificationResponseSchema,
} from "@farcaster/frame-sdk";
import { getUserNotificationDetails } from "@/lib/notification";

const appUrl = process.env.NEXT_PUBLIC_URL || "";

type SendFrameNotificationResult =
  | {
      state: "error";
      error: unknown;
      message: string;
    }
  | { state: "no_token"; message: string }
  | { state: "rate_limit"; message: string }
  | { state: "success"; message: string };

export async function sendFrameNotification({
  fid,
  title,
  body,
}: {
  fid: number;
  title: string;
  body: string;
}): Promise<SendFrameNotificationResult> {
  try {
    if (!fid) {
      return { state: "error", error: "Missing FID", message: "User FID is required to send notification." };
    }
    let notificationDetails = await getUserNotificationDetails(fid);
    if (!notificationDetails) {
      return { state: "no_token", message: "No notification token found for user." };
    }

    const response = await fetch(notificationDetails.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        notificationId: crypto.randomUUID(),
        title,
        body,
        targetUrl: appUrl,
        tokens: [notificationDetails.token],
      } satisfies SendNotificationRequest),
    });

    const responseJson = await response.json();

    if (response.status === 200) {
      const responseBody = sendNotificationResponseSchema.safeParse(responseJson);
      if (responseBody.success === false) {
        return { state: "error", error: responseBody.error.errors, message: "Notification response indicated failure." };
      }

      if (responseBody.data.result.rateLimitedTokens.length) {
        return { state: "rate_limit", message: "Rate limited tokens present." };
      }

      return { state: "success", message: "Notification sent successfully." };
    }
  } catch (error) {
    return { state: "error", error, message: "Failed to send notification due to an unexpected error." };
  }
  return { state: "error", error: "Unknown error", message: "Notification could not be sent." };
}