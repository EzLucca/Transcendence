import type { User } from "./User"

interface UserListProps {
  users: User[]
}

function UserList({ users }: UserListProps) {
  return (
    <div>
      <h2>Registered Users</h2>

      <ul>
        {users.map(user => (
          <li key={user.id}>
            {user.username} - {user.email}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default UserList
