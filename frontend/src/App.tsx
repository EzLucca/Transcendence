import { useEffect, useState } from 'react'
import './App.css'

// TypeScript interface describing the JSON returned by Go.
// Similar to our User struct in Go.
interface User {
  id: number
  username: string
  email: string
}

function App() {

  // Store the users returned by our backend.
  // useState<User[]> specifies that our state contains an array of users.
  const [users, setUsers] = useState<User[]>([])

  // Store an error message if our API request fails.
  const [error, setError] = useState('')

  // useEffect executes after the component mounts.
  // The empty dependency array means it runs on initial mounting.
  useEffect(() => {

    // Fetch users from our Go backend through the Vite proxy.
    fetch('/api/users')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch users')
        }

        // Convert the HTTP response body from JSON into JavaScript data.
        return response.json()
      })
      .then((data: User[]) => {
        // Update React's state with the received users.
        setUsers(data)
      })
      .catch(error => {
        setError(error.message)
      })

  }, [])

  return (
    <main>
      <h1>Registered Users</h1>

      {error && <p>{error}</p>}

      <ul>
        {users.map(user => (
          <li key={user.id}>
            {user.username} - {user.email}
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App