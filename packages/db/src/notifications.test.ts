import { describe, expect, it, vi } from "vitest";
import { notify } from "./notifications";

vi.mock("./client", () => ({ db: () => ({ notification: { createMany: () => Promise.reject(new Error("db down")) } }) }));

describe("notify", () => {
  it("never fails the action it rides on", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(notify("u1", [{ key: "k", kind: "plan", title: "t", href: "/" }])).resolves.toBeUndefined();
  });
});
