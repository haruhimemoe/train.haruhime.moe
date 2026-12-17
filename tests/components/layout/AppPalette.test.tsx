/**
 * @file tests/components/layout/AppPalette.test.tsx
 * @desc AppPalette opens on Ctrl K with train's nav; "Open my profile" and Sign out show only when signed in; Sign out runs signOut.
 * @author David @dvhsh (https://dvh.sh)
 * @created Wed Dec 16, 2026
 * @modified Wed Dec 16, 2026
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppPalette } from "@/components/layout/AppPalette";

const { push, navigation } = vi.hoisted(() => {
  const push = vi.fn();
  return {
    push,
    navigation: () => ({ useRouter: () => ({ push }), usePathname: () => "/" }),
  };
});
vi.mock("next/navigation", navigation);
// ui's CommandPalette imports the ".js" specifier.
vi.mock("next/navigation.js", navigation);

const { account, signOut } = vi.hoisted(() => ({
  account: { status: "signed-out" as "signed-out" | "signed-in" },
  signOut: vi.fn(() => new Promise<never>(() => undefined)),
}));
vi.mock("@/lib/account", () => ({
  useAccount: () => (account.status === "signed-in" ? { status: "signed-in" } : account),
  signOut,
}));

beforeEach(() => {
  push.mockClear();
  signOut.mockClear();
  account.status = "signed-out";
  localStorage.clear();
});

describe("AppPalette", () => {
  it("opens on Ctrl K with train's nav and Sign in", async () => {
    const user = userEvent.setup();
    render(<AppPalette />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Go to Home/ })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Open my profile" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Sign out" })).not.toBeInTheDocument();
  });

  it("shows the signed-in commands once signed in, and signs out", async () => {
    account.status = "signed-in";
    const user = userEvent.setup();
    render(<AppPalette />);
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("option", { name: "Sign in" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Open my profile" }));
    expect(push).toHaveBeenCalledWith("/me");
    await user.keyboard("{Control>}k{/Control}");
    await user.click(screen.getByRole("option", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
  });
});
