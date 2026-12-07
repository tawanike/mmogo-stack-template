import { describe, expect, it } from "vitest";
import { useUIStore } from "@/stores/use-ui-store";

describe("useUIStore", () => {
  it("toggles and sets sidebar open state", () => {
    useUIStore.setState({ isSidebarOpen: false });

    expect(useUIStore.getState().isSidebarOpen).toBe(false);
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().isSidebarOpen).toBe(true);

    useUIStore.getState().setSidebarOpen(false);
    expect(useUIStore.getState().isSidebarOpen).toBe(false);
  });
});
