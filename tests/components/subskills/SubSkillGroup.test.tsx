/**
 * @file tests/components/subskills/SubSkillGroup.test.tsx
 * @desc A skill's sub-skills: every sub-skill with its plain line, an index or "not enough
 *       plays", and its drivers linking to osu!.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SubSkillGroup } from "@/components/subskills/SubSkillGroup";

describe("SubSkillGroup", () => {
  it("lists each sub-skill with its line, index and drivers", () => {
    render(
      <SubSkillGroup
        skill="aim"
        reads={[
          [
            "aim.jumps",
            {
              rating: 3.2,
              index: 61.4,
              samples: 5,
              drivers: [{ scoreId: 1, beatmapId: 42, mods: ["DT"], value: 3.5, weight: 1 }],
            },
          ],
          ["aim.flow", { rating: 1, index: null, samples: 1, drivers: [] }],
        ]}
        names={new Map([[1, "Artist - Song [Insane]"]])}
      />,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("Big spaced jumps between notes")).toBeInTheDocument();
    expect(screen.getByText("Smooth, wide-angle movement")).toBeInTheDocument();
    expect(screen.getByText("61")).toBeInTheDocument();
    expect(screen.getByText("not enough plays")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Artist - Song [Insane]" })).toHaveAttribute(
      "href",
      "https://osu.ppy.sh/beatmaps/42",
    );
  });
});
