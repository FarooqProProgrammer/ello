import { listVocab } from "@repo/db";
import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getCurrentUser } from "@/lib/current-user";
import { matchWords } from "@/lib/nav";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    const words = matchWords(await listVocab(user.id), new URL(req.url).searchParams.get("q")?.slice(0, 80) ?? "");
    return NextResponse.json({ words: words.map(({ id, term, translation }) => ({ id, term, translation })) });
  } catch (err) {
    return errorResponse(err);
  }
}
