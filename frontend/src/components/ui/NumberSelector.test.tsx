import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NumberSelector from "./NumberSelector";

it("value + 1 when + is clicked", async () => {
  const onChange = vi.fn();
  render(<NumberSelector label="Players" value={5} min={1} max={10} onChange={onChange} />);

  const plusButton = screen.getByRole("button", { name: "Increase Players" });
  await userEvent.click(plusButton);

  // onChange should receive the next value
  expect(onChange).toHaveBeenCalledWith(6);
});
