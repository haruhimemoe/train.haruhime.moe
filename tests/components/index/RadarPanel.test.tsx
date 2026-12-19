/**
 * @file tests/components/index/RadarPanel.test.tsx
 * @desc The radar panel: an image named by its summary, a table fallback, gaps as "not enough
 *       plays", the sub-skill switch only when there is a sub-skill view, and a two-player legend.
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

import type { SkillIndex } from "@haruhimemoe/analysis";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RadarPanel } from "@/components/index/RadarPanel";
import { type IndexT, radarView } from "@/utils/radar-views";
import { skillAxes } from "@/utils/skill-index";

const t: IndexT = (key, values) => `${key}${values ? JSON.stringify(values) : ""}`;
const index: SkillIndex = {
  stars: 5,
  skills: {
    aim: { index: 62, confidence: 0.8 },
    speed: { index: 48, confidence: 0.5 },
    stamina: null,
    accuracy: { index: 50, confidence: 0.9 },
    reading: { index: 38, confidence: 0.7 },
    precision: { index: 45, confidence: 0.2 },
  },
};
const name = (s: string) => s.toUpperCase();

describe("RadarPanel", () => {
  it("draws an image, switches to a table and shows gaps", () => {
    const view = radarView([{ name: "a", axes: skillAxes(index) }], name, t);
    render(<RadarPanel skills={view} subSkills={null} />);
    expect(screen.getByRole("img", { name: /AIM 62/ })).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getAllByRole("img")[0]?.querySelectorAll("[tabindex='0']")).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Show as table" }));
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(7);
    const stamina = within(table).getByRole("rowheader", { name: "STAMINA" }).closest("tr");
    expect(stamina).toHaveTextContent("notEnough");
    expect(screen.getByRole("button", { name: "Show as chart" })).toBeInTheDocument();
  });

  it("offers sub-skills and names two players in a legend", () => {
    const view = radarView(
      [
        { name: "a", axes: skillAxes(index) },
        { name: "b", axes: skillAxes(index) },
      ],
      name,
      t,
    );
    render(<RadarPanel skills={view} subSkills={view} />);
    expect(screen.getByRole("radio", { name: "Sub-skills" })).toBeInTheDocument();
    const legend = screen.getByRole("list", { name: "Players" });
    expect(within(legend).getByText("b")).toBeInTheDocument();
  });
});
