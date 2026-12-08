import type { User, Sport, Availability } from "../../types";

export async function getSports(id: number): Promise<Sport[]> {
  const response = await fetch(`/api/user_sport/${id}`);
  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    throw new Error("Failed to fetch user_sport");
  }
  const result = await response.json();
  return result;
}

export async function getAvailability(id: number): Promise<Availability[]> {
  const response = await fetch(`/api/user_availability/${id}`);
  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    throw new Error("Failed to fetch availability");
  }
  const result = await response.json();
  return result;
}

export async function getUser(id: number): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  const data = await response.json();

  if (!response.ok) {
    console.log("user: ", id);
    console.log(data);
    throw new Error(data.error || "Failed to fetch user");
  }

  return data as User;
}

export async function getUsers(): Promise<User[]> {
  const response = await fetch("/api/users");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch users");
  }

  return data;
}

// async function that will save the user on the database
export async function registerUser(
  username: string,
  email: string,
  firstname: string,
  lastname: string,
  dob: string,
  password: string
): Promise<void> {
  const response = await fetch("/api/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      email,
      firstname,
      lastname,
      dob,
      password
    })
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to create users");
  }
}

// Submit credentials. The browser saves the login cookie from the response.
export async function loginUser(email: string, password: string): Promise<User> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to log in");
  }

  return data;
}

export async function logoutUser(): Promise<void> {
  const response = await fetch("/api/auth/logout", {
    method: "POST"
  });

  if (!response.ok) {
    throw new Error("Failed to log out");
  }
}

// Check the login cookie and return the current user, or null if logged out.
export async function fetchCurrentUser(): Promise<User | null> {
  const response = await fetch("/api/auth/me");

  // Unauthorized
  if (response.status === 401) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to get current user");
  }

  return data;
}
