import { describe, expect, it } from "vitest";
import { useAuthStore } from "@/stores/use-auth-store";

describe("useAuthStore", () => {
  it("sets and clears auth user state", () => {
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();

    useAuthStore.getState().setUser({
      id: "user-1",
      email: "user@example.com",
      fullName: "Tawanda",
    });
    expect(useAuthStore.getState().user?.email).toBe("user@example.com");

    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
