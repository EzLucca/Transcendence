package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

// Structs work similarly to C/C++.
// Capitalized fields are exported (accessible from other packages).
// JSON tags define the field names when converted to JSON.
type User struct {
	ID       int    `json:"id"`
	Username string `json:"username"`
	Email    string `json:"email"`
}

// HTTP handler for GET /api/users.
// response: Used to construct the HTTP response.
// request: Pointer containing information about the incoming request.
func getUsers(response http.ResponseWriter, request *http.Request) {
	// Query returns all matching rows from the database.
	rows, err := db.Query("SELECT id, username, email FROM users")
	if err != nil {
		http.Error(response, "Failed to get users", http.StatusInternalServerError)
		return
	}

	// db.Query() gives us a rows object that holds resources for the database query.
	// defer schedules rows.Close() to run when getUsers() finishes,
	// releasing those resources even if we return early.
	defer rows.Close()

	// Start with an empty slice where we'll store users from the database.
	users := []User{}

	// rows.Next() moves through the returned database rows one at a time.
	for rows.Next() {
		var user User

		// Scan copies the columns from the current database row
		// into our User struct fields.
		err := rows.Scan(&user.ID, &user.Username, &user.Email)
		if err != nil {
			http.Error(response, "Failed to read user", http.StatusInternalServerError)
			return
		}

		// append() adds an element to a slice.
		// Similar idea to vector.push_back() in C++.
		users = append(users, user)
	}

	response.Header().Set("Content-Type", "application/json")

	if err := json.NewEncoder(response).Encode(users); err != nil {
		log.Println("Failed to encode users:", err)
	}
}

// Handles POST /api/users and inserts a new user into the database.
func createUser(response http.ResponseWriter, request *http.Request) {
	var user User

	// Decode the JSON request body into our User struct.
	// &user gives Decode() the address so it can modify the struct.
	err := json.NewDecoder(request.Body).Decode(&user)
	if err != nil {
		http.Error(response, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Execute an INSERT query.
	// ? placeholders are replaced by the arguments after the SQL string.
	_, err = db.Exec(
		"INSERT INTO users (username, email) VALUES (?, ?)",
		user.Username,
		user.Email,
	)
	if err != nil {
		http.Error(response, "Failed to create user", http.StatusInternalServerError)
		return
	}

	// 201 Created is the standard HTTP status for successfully creating something.
	response.WriteHeader(http.StatusCreated)
}

func main() {
	initDatabase()
	
	http.HandleFunc("/api/health", func(response http.ResponseWriter, request *http.Request) {
		fmt.Fprintln(response, "oooOK")
	})

	// Register a named handler for GET requests.
	http.HandleFunc("GET /api/users", getUsers)

	// POST request handler.
	http.HandleFunc("POST /api/users", createUser)

	fmt.Println("Server running on :8080")

	// Start the server. nil means use Go's default HTTP router.
	// log.Fatal prints an error and terminates the program if the server fails.
	log.Fatal(http.ListenAndServe(":8080", nil))
}