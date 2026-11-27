import { getUser } from "../features/users/usersApi";
import { useEffect, useState } from "react";
import type { User, Sport, Availability } from "../types";

// TODO(hieu): placeholder function
function get_login_user() {
  return 3;
}

async function getSports(id: number): Promise<Sport[]> {
  const response = await fetch(`/api/user_sport/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch user_sport");
  }
  const result = await response.json();
  return result;
}

async function getAvailability(id: number): Promise<Availability[]> {
  const response = await fetch(`/api/user_availability/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch availability");
  }
  const result = await response.json();
  return result;
}

function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [sports, setSports] = useState<Sport[] | null>(null);
  const [availability, setAvailability] = useState<Availability[] | null>(null);
  const user_id = get_login_user();

  useEffect(() => {
    getUser(user_id).then((data) => setUser(data));
    getSports(user_id).then((data) => setSports(data));
    getAvailability(user_id).then((data) => setAvailability(data));
  }, [user_id]);

  if (!user || !sports || !availability) return <p>Loading..</p>;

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
          <li key={sport.SportName}>{sport.SportName}</li>
        ))}{" "}
      </div>
      <br />
      <div>
        My availibility:{" "}
        {availability.map((a) => (
          <li key={`${a.ID} - ${a.DayOfTheWeek}`}>
            {a.DayOfTheWeek}: {a.StartTime} - {a.EndTime}
          </li>
        ))}
      </div>
    </main>
  );
}

export default Profile;
