import React from "react";
import { render, screen } from "@testing-library/react";
import SavedBuildList from "../../components/saved-builds/SavedBuildList";

jest.mock("../../components/saved-builds/SavedBuildCard", () => ({ build }) => (
  <div data-testid="saved-build-card">{build.config_name}</div>
));

describe("SavedBuildList", () => {
  test("renders saved build names", () => {
    render(<SavedBuildList builds={[{ id: 1, config_name: "Printer build" }]} />);
    expect(screen.getByText("Printer build")).toBeInTheDocument();
  });

  test("renders the empty state", () => {
    render(<SavedBuildList builds={[]} />);
    expect(screen.getByText(/no saved builds/i)).toBeInTheDocument();
  });
});
