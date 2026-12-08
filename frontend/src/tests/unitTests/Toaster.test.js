import React from "react";
import { render } from "@testing-library/react";
import { Toaster } from "../../components/ui/sonner";

jest.mock("next-themes", () => ({ useTheme: () => ({ theme: "dark" }) }));
jest.mock("sonner", () => ({ Toaster: (props) => <div data-testid="toaster" data-theme={props.theme} /> }));
jest.mock("lucide-react", () => ({ CircleCheckIcon: () => null, InfoIcon: () => null, TriangleAlertIcon: () => null, OctagonXIcon: () => null, Loader2Icon: () => null }));

test("renders the configured toaster", () => {
  const { getByTestId } = render(<Toaster />);
  expect(getByTestId("toaster")).toHaveAttribute("data-theme", "dark");
});
