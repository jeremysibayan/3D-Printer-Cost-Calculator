import React from "react";
import {
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";

import SavedBuildsPage from "./SavedBuildsPage";
import {
  getSavedBuilds,
} from "../api/savedBuildsApi";

jest.mock("../api/savedBuildsApi", () => ({
  createSavedBuild: jest.fn(),
  deleteSavedBuild: jest.fn(),
  getSavedBuild: jest.fn(),
  getSavedBuilds: jest.fn(),
  loadSavedBuild: jest.fn(),
  updateSavedBuild: jest.fn(),
}));

jest.mock("../components/saved-builds/SavedBuildForm", () => {
  return function MockSavedBuildForm() {
    return <div>Saved Build Form</div>;
  };
});

jest.mock("../components/saved-builds/SavedBuildList", () => {
  return function MockSavedBuildList({ builds }) {
    return (
      <div data-testid="saved-build-list">
        {builds.map((build) => (
          <p key={build.id}>{build.config_name}</p>
        ))}
      </div>
    );
  };
});

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("SavedBuildsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    getSavedBuilds.mockResolvedValue([
      {
        id: 1,
        config_name: "Test Printer Build",
        build_cost: 12.5,
        configuration: {},
      },
    ]);
  });

  test("loads and displays saved builds", async () => {
    render(
      <MemoryRouter>
        <SavedBuildsPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", {
        name: /saved builds/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Test Printer Build")
    ).toBeInTheDocument();

    expect(getSavedBuilds).toHaveBeenCalled();
  });

  test("displays an error when saved builds fail to load", async () => {
    getSavedBuilds.mockRejectedValueOnce({
      response: {
        data: {
          detail: "Unable to load saved builds.",
        },
      },
    });

    render(
      <MemoryRouter>
        <SavedBuildsPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to load saved builds."
    );
  });
});