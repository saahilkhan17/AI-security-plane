import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CiPipeline } from "./ci-pipeline";

function reduceMotion() {
  const original = window.matchMedia;
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
    ...original(query),
    matches: query.includes("prefers-reduced-motion"),
  }));
}

describe("CiPipeline", () => {
  it("shows the finished run, without scrubbing, under reduced motion", () => {
    reduceMotion();
    render(<CiPipeline />);

    expect(screen.getByText("Merged by you")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(10);
    // Validation is reported honestly: no test execution happens today.
    expect(screen.getByText(/static re-scan passed · tests not run/)).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("labels GitHub Actions available and the other CI systems planned", async () => {
    const user = userEvent.setup();
    render(<CiPipeline />);

    const github = screen.getByRole("tab", { name: "GitHub Actions" });
    expect(github).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Available · installed for you")).toBeInTheDocument();
    expect(screen.getByText(/permissions: \{\}/, { selector: "code" })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Jenkins/ }));
    expect(screen.getByRole("tab", { name: /Jenkins/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Planned · sketch")).toBeInTheDocument();
    expect(screen.getByText(/Planned: not available yet/)).toBeInTheDocument();
    expect(screen.queryByText("Available · installed for you")).not.toBeInTheDocument();
  });

  it("moves between CI tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<CiPipeline />);

    screen.getByRole("tab", { name: "GitHub Actions" }).focus();
    await user.keyboard("{ArrowLeft}");
    const gitlab = screen.getByRole("tab", { name: /GitLab CI/ });
    expect(gitlab).toHaveAttribute("aria-selected", "true");
    expect(gitlab).toHaveFocus();
  });
});
