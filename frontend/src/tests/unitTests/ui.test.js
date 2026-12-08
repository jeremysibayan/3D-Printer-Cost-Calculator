import React from "react";
import { render, screen } from "@testing-library/react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

describe("shared UI components", () => {
  test("renders button variants and children", () => { render(<Button variant="orange_button">Save build</Button>); expect(screen.getByRole("button", { name: "Save build" })).toHaveClass("bg-[#F2542D]"); });
  test("renders an input with its supplied type", () => { render(<Input aria-label="email" type="email" />); expect(screen.getByLabelText("email")).toHaveAttribute("type", "email"); });
});
