import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
// Simulates real user actions (click, type)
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

// async: the click takes time, so we await it before checking
it("calls onClose when Close is clicked", async () => {
  // Fake function that records whether it was called
  const onClose = vi.fn();
  render(
    <Popup title="Privacy" onClose={onClose}>
      <p>Some texts</p>
    </Popup>
  );

  // Find the button whose name contains "close" (any case) and click it
  await userEvent.click(screen.getByRole("button", { name: /close/i }));

  // The fake onClose should have been called exactly once
  expect(onClose).toHaveBeenCalledTimes(1);
});
