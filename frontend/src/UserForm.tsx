import { useState } from "react"
import { createUser } from "./api/Users"

// Describes the useForm expects to receive
interface UserFormProps {
    onUserCreated: () => Promise<void>
}

function UserForm({ onUserCreated }: UserFormProps) {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // handleSubmit runs whent the user submit a form
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        // prevent reload
        event.preventDefault()

        setError('')
        setLoading(true)

        try {
            await createUser(username, email)

            setUsername('')
            setEmail('')

            await onUserCreated()
        } catch (error) {
            setError('Failed to create user')
        } finally {
            setLoading(false)
        }
    }


    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={event => setUsername(event.target.value)}
                required
            />

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Register'}
            </button>

            {error && <p>{error}</p>}
        </form>
    )
}

export default UserForm
