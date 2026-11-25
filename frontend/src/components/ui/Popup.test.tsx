import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

it("calls onClose when Close is clicked", async () => {
  const onClose = vi.fn();
  render(
    <Popup title="Privacy" onClose={onClose}>
      <p>Some texts</p>
    </Popup>
  );

  // Find the button whose name contains "close" and click it, case ignored
  await userEvent.click(screen.getByRole("button", { name: /close/i }));

  // The fake onClose should have been called once
  expect(onClose).toHaveBeenCalledTimes(1);
});
