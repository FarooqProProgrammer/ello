import { applyOverrides, fillMissingRoutes, loadEnv, mayUseCustomBaseUrl, type Env } from "@repo/config";
import { loadAiOverrides } from "./ai-settings";
import { db } from "./client";

/**
 * .env values with the learner's Settings-page overrides layered on top.
 * Roles without a usable provider fall back to one that has credentials.
 * Shared by the web app and background jobs.
 */
export async function getEffectiveEnv(userId: string): Promise<Env> {
  const env = loadEnv();
  const [overrides, user] = await Promise.all([
    loadAiOverrides(userId, env.APP_SECRET),
    db().user.findUnique({ where: { id: userId }, select: { role: true } }),
  ]);
  // A base URL saved by someone who may not set one is ignored, so server keys never follow it.
  if (!mayUseCustomBaseUrl(Boolean(process.env.BETTER_AUTH_SECRET), user?.role ?? "user")) overrides.openaiBaseUrl = null;
  return fillMissingRoutes(applyOverrides(env, overrides));
}
