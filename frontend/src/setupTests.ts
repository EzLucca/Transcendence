import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// afterEach: Vitest runs this function after each it(...) block
afterEach(() => {
  // cleanup everything render(...) added
  cleanup();
});
