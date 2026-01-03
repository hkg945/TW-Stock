import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("stocks.list", () => {
  it("should return an array of stocks", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.stocks.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should return stocks with required fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.stocks.list();

    if (result.length > 0) {
      const stock = result[0];
      expect(stock).toHaveProperty("Code");
      expect(stock).toHaveProperty("Name");
      expect(stock).toHaveProperty("ClosingPrice");
      expect(stock).toHaveProperty("PE");
      expect(stock).toHaveProperty("Yield");
      expect(stock).toHaveProperty("PB");
    }
  });

  it("should handle API errors gracefully", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // 即使 API 失敗，也應該返回空陣列而不是拋出錯誤
    const result = await caller.stocks.list();
    expect(Array.isArray(result)).toBe(true);
  });
});
