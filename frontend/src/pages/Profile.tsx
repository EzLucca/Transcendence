import { useEffect, useState } from "react";
import type { Sport, Availability } from "../types";
import { useAuth } from "../features/users/AuthProvider";

async function getSports(id: number): Promise<Sport[]> {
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

async function getAvailability(id: number): Promise<Availability[]> {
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

function Profile() {
  const { user, loading, error } = useAuth();
  const [sports, setSports] = useState<Sport[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);

  useEffect(() => {
    if (!user) {
      return;
    }
		getSports(user.id).then((data) => setSports(data))
		getAvailability(user.id).then((data) => setAvailability(data))
  }, [user]);

  if (loading) return <p>Loading..</p>;
  if (error) return <p>{error}</p>;
  if (!user) return <p>Please log in to view your profile.</p>;

  return (
    <main className="page-layout">
      <h1 className="page-title">Profile</h1>
      <p className="mt-2">Welcome to your best profile.</p>
      <div>Username: {user.username}</div>
      <div>First Name: {user.firstname}</div>
      <div>Last Name: {user.lastname}</div>
      <div>Email: {user.email}</div>
      <div>Date of Birth: {user.dob}</div>
      <br />
      <div>
        {" "}
        Sports I play:{" "}
        {sports.map((sport) => (
          <li key={sport.sport_name}>{sport.sport_name}</li>
        ))}{" "}
      </div>
      <br />
      <div>
        My availibility:{" "}
        {availability.map((a) => (
          <li key={`${a.user_id} - ${a.day_of_the_week}`}>
            {a.day_of_the_week}: {a.start_time} - {a.end_time}
          </li>
        ))}
      </div>
    </main>
  );
}

export default Profile;
