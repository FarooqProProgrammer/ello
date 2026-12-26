import { markNotificationsRead } from "@repo/db";
import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getCurrentUser } from "@/lib/current-user";

/** Marks all of the learner's notifications as read. */
export async function POST() {
  try {
    const user = await getCurrentUser();
    await markNotificationsRead(user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
