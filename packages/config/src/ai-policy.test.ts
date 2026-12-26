import { describe, expect, it } from "vitest";
import { mayUseCustomBaseUrl, testCredentials } from "./ai-policy";

const base = { ownKey: null, serverKey: "server", configuredBaseUrl: "https://llm.example/v1" };

describe("AI base URL policy", () => {
  it("lets only admins use a custom base URL when accounts are on", () => {
    expect(mayUseCustomBaseUrl(true, "user")).toBe(false);
    expect(mayUseCustomBaseUrl(true, "admin")).toBe(true);
    expect(mayUseCustomBaseUrl(false, "user")).toBe(true);
  });
  it("never sends the server key to another URL", () => {
    expect(testCredentials({ ...base, requestBaseUrl: "https://evil.example" }).apiKey).toBeUndefined();
    expect(testCredentials({ ...base, ownKey: "own", requestBaseUrl: "https://evil.example" }).apiKey).toBeUndefined();
    expect(testCredentials({ ...base, requestBaseUrl: null }).apiKey).toBe("server");
  });
  it("uses a typed key with a typed URL", () => {
    expect(testCredentials({ ...base, requestKey: "typed", requestBaseUrl: "https://x.example" }).apiKey).toBe("typed");
  });
  it("keeps the server key for the configured URL, ignoring a trailing slash", () => {
    expect(testCredentials({ ...base, requestBaseUrl: "https://llm.example/v1/" }).apiKey).toBe("server");
    expect(testCredentials({ ...base, requestBaseUrl: undefined })).toEqual({ apiKey: "server", baseUrl: "https://llm.example/v1" });
  });
  it("treats an empty URL as the official endpoint", () => {
    expect(testCredentials({ ...base, requestBaseUrl: null })).toEqual({ apiKey: "server", baseUrl: null });
  });
  it("prefers the learner's own key over the server key", () => {
    expect(testCredentials({ ...base, ownKey: "own", requestBaseUrl: undefined }).apiKey).toBe("own");
  });
});
