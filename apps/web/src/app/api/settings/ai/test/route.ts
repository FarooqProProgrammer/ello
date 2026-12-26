import { listModels } from "@repo/ai";
import { loadEnv, mayUseCustomBaseUrl, PROVIDERS, testCredentials } from "@repo/config";
import { loadAiOverrides } from "@repo/db";
import { authEnabled } from "@/lib/auth";
import { getCurrentUser } from "@/lib/current-user";
import { NextResponse } from "next/server";
import { z } from "zod";
import { aiEnvFor } from "@/lib/ai-env";
import { errorResponse, parseBody } from "@/lib/api";

const bodySchema = z.object({
  provider: z.enum(PROVIDERS),
  /** Unsaved key typed in the form; falls back to the saved/.env key. */
  apiKey: z.string().max(400).optional(),
  baseUrl: z.string().max(400).nullable().optional(),
});

/** Tests a provider credential by listing its models. */
export async function POST(req: Request) {
  try {
    const body = await parseBody(req, bodySchema);
    const user = await getCurrentUser();
    const env = await aiEnvFor(user.id);
    let apiKey = body.apiKey?.trim() || env.ANTHROPIC_API_KEY;
    let baseUrl: string | null = null;
    if (body.provider === "openai") {
      const server = loadEnv();
      ({ apiKey, baseUrl } = testCredentials({
        requestKey: body.apiKey,
        requestBaseUrl: mayUseCustomBaseUrl(authEnabled(), user.role) ? body.baseUrl : undefined,
        ownKey: (await loadAiOverrides(user.id, server.APP_SECRET)).openaiApiKey ?? null,
        serverKey: server.OPENAI_API_KEY,
        configuredBaseUrl: env.OPENAI_BASE_URL,
      }));
    }

    const started = Date.now();
    try {
      const models = await listModels(body.provider, { apiKey, baseUrl });
      return NextResponse.json({ ok: true, ms: Date.now() - started, models });
    } catch (err) {
      const status = (err as { status?: number }).status;
      const message =
        status === 401 || status === 403
          ? "Key rejected by the provider."
          : status === 404
            ? "The endpoint doesn't expose a models list. Check the base URL."
            : (err as Error).message || "Connection failed.";
      return NextResponse.json({ ok: false, error: status ? `${status} — ${message}` : message }, { status: 200 });
    }
  } catch (err) {
    return errorResponse(err);
  }
}
