import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthProvider";
import AuthPopup from "./AuthPopup";

afterEach(() => vi.unstubAllGlobals());

function AuthFlow() {
  const [open, setOpen] = useState(true);
  const { user, loading } = useAuth();
  return (
    <>
      {loading && <p>Checking session</p>}
      {user && <p>Signed in as {user.username}</p>}
      {open && <AuthPopup onClose={() => setOpen(false)} />}
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/onboarding" element={<p>Onboarding page</p>} />
      </Routes>
    </>
  );
}

function setup(loginFails = false, registrationFails = false) {
  let loginAttempts = 0;
  const fetchMock = vi.fn(async (url: string) => {
    if (url === "/api/auth/me") return new Response(null, { status: 401 });
    if (url === "/api/users")
      return new Response(
        JSON.stringify(registrationFails ? { error: "Email already exists" } : { id: 1 }),
        { status: registrationFails ? 409 : 201 }
      );
    if (url === "/api/auth/login") {
      loginAttempts++;
      if (loginFails && loginAttempts === 1) {
        return new Response(JSON.stringify({ error: "Failed to log in" }), { status: 500 });
      }
      return new Response(
        JSON.stringify({
          id: 1,
          username: "alice",
          email: "alice@example.com",
          firstname: "Alice",
          lastname: "Jones",
          dob: "1995-07-22"
        })
      );
    }
    throw new Error(`Unexpected request: ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  render(
    <MemoryRouter>
      <AuthProvider>
        <AuthFlow />
      </AuthProvider>
    </MemoryRouter>
  );
  return fetchMock;
}

async function fillRegistration() {
  const user = userEvent.setup();
  await waitFor(() => expect(screen.queryByText("Checking session")).toBeNull());
  await user.click(screen.getByRole("button", { name: "Sign up" }));
  await user.type(screen.getByLabelText("Username"), "alice");
  await user.type(screen.getByLabelText("Email"), "alice@example.com");
  await user.type(screen.getByLabelText("Password"), "TestPassword123!");
  await user.type(screen.getByLabelText("First Name"), "Alice");
  await user.type(screen.getByLabelText("Last Name"), "Jones");
  await user.type(screen.getByLabelText("Date of Birth"), "1995-07-22");
  await user.click(screen.getByRole("button", { name: "Register" }));
  return user;
}

it("registers, signs in, closes the popup, and opens onboarding", async () => {
  const fetchMock = setup();
  await fillRegistration();
  expect(await screen.findByText("Onboarding page")).toBeTruthy();
  expect(screen.getByText("Signed in as alice")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    "/api/auth/me",
    "/api/users",
    "/api/auth/login"
  ]);
});

it("retries login without registering again when the account was already created", async () => {
  const fetchMock = setup(true);
  const user = await fillRegistration();
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByText("Home page")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Continue to onboarding" }));
  expect(await screen.findByText("Onboarding page")).toBeTruthy();
  expect(fetchMock.mock.calls.filter(([url]) => url === "/api/users")).toHaveLength(1);
});

it("keeps registration open when the account could not be created", async () => {
  const fetchMock = setup(false, true);
  await fillRegistration();
  expect((await screen.findByRole("alert")).textContent).toBe("Email already exists");
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(screen.getByText("Home page")).toBeTruthy();
  expect(fetchMock.mock.calls.some(([url]) => url === "/api/auth/login")).toBe(false);
});
