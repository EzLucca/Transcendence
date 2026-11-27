import {getUser} from  "../features/users/usersApi"
import {useEffect, useState} from "react"

// TODO(hieu): placeholder function
function get_login_user() {
	return 2;
}

interface Sport {
	user_id: number;
	Username: string
	SportName: string
}

async function getSports(id: number): Sport[] {
	const response = await fetch(`/api/user_sport/${id}`); 
	if (!response.ok) {
		throw new Error("Failed to fetch user_sport")
	}
	const result = await response.json();
	return result
}

function Profile() {
	const [user, setUser] = useState<User | null>(null)
	const [sports, setSports] = useState<Sports[] | null>(null)
	const user_id = get_login_user();

	useEffect(() => {
			getUser(user_id).then((data) => setUser(data))
			getSports(user_id).then((data) => setSports(data))
		}, [])

	if (!user || !sports) return <p>Loading..</p>;

  return (
    <main className="page-layout">
      <h1 className="page-title">Profile</h1>
      <p className="mt-2">Welcome to your best profile.</p>
			<div>Username: {user.username}</div>
			<div>First Name: {user.firstname}</div>
			<div>Last Name: {user.lastname}</div>
			<div>Email: {user.email}</div>
			<div>Date of Birth: {user.dob}</div>
			<br/>
			<div> Sports I play: {sports.map((sport) => (
				<li key={sport.SportName}>
					{sport.SportName}
				</li>
			))} </div>
    </main>
  );
}

export default Profile;
