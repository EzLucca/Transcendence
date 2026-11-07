import type { User } from "./user.types";

// Interface describes the structure of the object
// UserListProps expect to receive a property users
// In this case will be a empty list
interface UserListProps {
  users: User[];
}

// Definition of the function UserList that will
// take an object, extract the users property
// from it and use UserListProps to specify the
// object's type
function UserList({ users }: UserListProps) {
  // return uses javascript map to iterate over
  // the users name and email as a list
  return (
    <div>
      <h2>Registered Users</h2>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.username} - {user.email}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserList;
