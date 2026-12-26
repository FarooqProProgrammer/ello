/** With accounts on, a custom endpoint is the operator's choice: only admins may set or use one. */
export function mayUseCustomBaseUrl(accountsOn: boolean, role: string): boolean {
  return !accountsOn || role === "admin";
}

const trimSlashes = (url: string) => url.replace(/\/+$/, "");

/**
 * Key and endpoint for the OpenAI connection test. A saved key (the learner's or the server's) only
 * goes to the configured or official endpoint; any other URL from the request needs a typed key.
 * `requestBaseUrl`: undefined = use the configured URL, null/"" = the official endpoint.
 */
export function testCredentials(input: {
  requestKey?: string;
  requestBaseUrl: string | null | undefined;
  ownKey: string | null;
  serverKey: string | undefined;
  configuredBaseUrl: string | undefined;
}): { apiKey: string | undefined; baseUrl: string | null } {
  const configured = input.configuredBaseUrl ?? null;
  const baseUrl = input.requestBaseUrl === undefined ? configured : input.requestBaseUrl?.trim() || null;
  const trusted = baseUrl === null || (configured !== null && trimSlashes(baseUrl) === trimSlashes(configured));
  const apiKey = input.requestKey?.trim() || (trusted ? input.ownKey || input.serverKey : undefined);
  return { apiKey, baseUrl };
}
