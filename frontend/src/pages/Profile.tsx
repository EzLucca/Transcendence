import { useEffect, useState, Fragment } from "react";
import type { Sport, Availability, User } from "@/types";
import { useAuth } from "@/features/users/AuthProvider";
import Button from "@/components/ui/Button";
import { getSports, getAvailability } from "@/features/users/usersApi";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = [
  { id: 1, label: "Mor" },
  { id: 2, label: "Mid" },
  { id: 3, label: "Aft" },
  { id: 4, label: "Eve" },
  { id: 5, label: "Night" }
];

function Profile() {
  const { user } = useAuth();
  if (!user) return <p>Please log in to view your profile.</p>;

  return <ProfileContent key={user.id} user={user} />;
}

function ProfileContent({ user }: { user: User }) {
  const [sports, setSports] = useState<Sport[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([getSports(user.id), getAvailability(user.id)])
      .then(([sportsData, availabilityData]) => {
        if (!active) return;
        setSports(sportsData);
        setAvailability(availabilityData);
      })
      .catch(() => {
        if (active) setError("Failed to load profile data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  if (loading) return <p role="status">Loading profile...</p>;
  if (error) return <p role="alert">{error}</p>;

  const avail_set = new Set(availability.map((a) => `${a.day}|${a.slot_id}`));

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
        <div className="mb-2"> Sports I play: </div>
        <div className="pb-10">
          {sports.map((sport) => (
            <Button className="mr-2" key={sport.sport_name}>
              {sport.sport_name}
            </Button>
          ))}
        </div>

        <div className="label-text mb-2">My availability</div>
        <div className="grid grid-cols-8 gap-1 items-center text-center">
          <div />

          {DAYS.map((day) => (
            <div key={day} className="text-xs md:text-base text-center">
              {day}
            </div>
          ))}

          {SLOTS.map((slot) => (
            <Fragment key={slot.id}>
              <div className="text-xs md:text-base">{slot.label}</div>

              {DAYS.map((day) => {
                const key = `${day}|${slot.id}`;
                const is_avail = avail_set.has(key);
                return (
                  <div
                    className={[
                      "min-h-[30px] border-2 border-main-text",
                      is_avail ? "bg-highlight" : "bg-content-bg"
                    ].join(" ")}
                    key={day}
                  ></div>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <br />
    </main>
  );
}

export default Profile;
