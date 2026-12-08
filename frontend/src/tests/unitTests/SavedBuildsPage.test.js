import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import SavedBuildsPage from "../../components/pages/SavedBuildsPage";
import { getSavedBuilds } from "../../api/savedBuildsApi";

jest.mock("../../api/savedBuildsApi", () => ({ getSavedBuilds: jest.fn(), createSavedBuild: jest.fn(), deleteSavedBuild: jest.fn(), getSavedBuild: jest.fn(), loadSavedBuild: jest.fn(), updateSavedBuild: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn() } }));
jest.mock("../../components/saved-builds/SavedBuildForm", () => () => <div>Saved build form</div>);
jest.mock("../../components/saved-builds/SavedBuildList", () => ({ builds }) => <div>{builds.map((build) => <p key={build.id}>{build.config_name}</p>)}</div>);

describe("SavedBuildsPage", () => {
  beforeEach(() => { jest.clearAllMocks(); sessionStorage.clear(); });

  test("loads and displays saved builds", async () => {
    getSavedBuilds.mockResolvedValue([{ id: 1, config_name: "Desk Printer" }]);
    render(<SavedBuildsPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: /saved builds/i })).toBeInTheDocument());
    expect(screen.getByText("Desk Printer")).toBeInTheDocument();
  });

  test("shows an error when saved builds fail to load", async () => {
    getSavedBuilds.mockRejectedValue({ response: { data: { detail: "Unable to load builds" } } });
    render(<SavedBuildsPage />);
    expect(await screen.findByText("Unable to load builds")).toBeInTheDocument();
  });
});
