import type { User } from "../User";

export async function getUsers(): Promise<User[]> {
  const response = await fetch("/api/users");

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  return response.json();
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
    throw new Error("Failed to create user");
  }
}
