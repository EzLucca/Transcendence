import { useEffect, useState } from 'react'
import UserForm from './UserForm'
import UserList from './UserList'
import { getUsers } from './api/Users'
import type { User } from './User'
import './App.css'

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState('')

  const fetchUsers = async () => {
    try {
      setError('')

      const data = await getUsers()

      setUsers(data)
    } catch (error) {
      setError('Failed to fetch users')
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  return (
    <main>
      <h1>Register User</h1>

      <UserForm onUserCreated={fetchUsers} />

      {error && <p>{error}</p>}

      <UserList users={users} />
    </main>
  )
}

export default App
