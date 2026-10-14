import { useState } from "react";
import { createUser } from "./api/Users";

// Interface describes the structure of the object
// Here it useFormProps expects to receive a property called onUserCreated
// onUserCreated is a function asynchronous
interface UserFormProps {
    onUserCreated: () => Promise<void>
}

// Definition of the function UserForm that will
// take an object, extract the onUserCreated property
// from it and use UserFormProps to specify the 
// object's type
function UserForm({ onUserCreated }: UserFormProps) {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // handleSubmit runs when the user submit a form
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        // prevent reload
        event.preventDefault()

        setError('')
        setLoading(true)

        try {
            // async function to make api call to create save user on database
            // otherwise will throw error
            await createUser(username, email)

            // Reset to empty
            setUsername('')
            setEmail('')

            // fetchUsers is invoked here updating the list
            // because on the interface onUserCreated is Promise(void)
            // it need the await to let the handleSubmit refresh before
            // leaving the try catch.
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
