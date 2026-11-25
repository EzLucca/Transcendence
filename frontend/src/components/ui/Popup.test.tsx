import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Popup from "./Popup";

it("shows the title and content", () => {
  render(
    <Popup title="Privacy" onClose={() => {}}>
      <p> Some texts </p>
    </Popup>
  );

  expect(screen.getByText("Privacy")).toBeTruthy();
  expect(screen.getByText("Some texts")).toBeTruthy();
});
