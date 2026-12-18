/**
 * @file tests/components/insights/TrendChart.test.tsx
 * @desc The trend chart has a text alternative: a named image and a table with every month.
 * @author David @dvhsh (https://dvh.sh)
 * @created Fri Dec 18, 2026
 * @modified Fri Dec 18, 2026
 */

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrendChart } from "@/components/insights/TrendChart";

describe("TrendChart", () => {
  it("reads as an image with a title and a table of its months", () => {
    render(
      <TrendChart
        points={[
          { month: "2026-10", value: 2.5, samples: 4 },
          { month: "2026-12", value: 3.1, samples: 7 },
        ]}
        label="Aim by month"
        monthHeader="Month"
        valueHeader="Value"
        scoresHeader="Scores"
      />,
    );
    expect(screen.getByRole("img", { name: "Aim by month" })).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Aim by month" });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(within(table).getByText("2026-12")).toBeInTheDocument();
  });
});
