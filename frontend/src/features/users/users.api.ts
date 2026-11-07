import type { User } from "./user.types";

export async function getUsers(): Promise<User[]> {
  const response = await fetch("/api/users");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch users");
  }

  return data;
}

// async function that will save the user on the database
export async function createUser(username: string, email: string): Promise<void> {
  const response = await fetch("/api/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      email
    })
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to create users");
  }
}
