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

	// []User is a slice (similar to std::vector<User>).
	// := declares a variable with automatic type inference (similar to C++ auto).
	users := []User{
		{ID: 1, Username: "Waltteri", Email: "waltteri@heino.com"},
		{ID: 2, Username: "User2", Email: "user2@example.com"},
	}

	// Specify that the HTTP response contains JSON.
	response.Header().Set("Content-Type", "application/json")

	// Convert the users slice to JSON and write it to the response.
	// Go returns errors as values rather than using C++-style exceptions.
	if err := json.NewEncoder(response).Encode(users); err != nil {
		log.Println("Failed to encode users:", err)
	}
}

func main() {
	initDatabase()
	
	http.HandleFunc("/api/health", func(response http.ResponseWriter, request *http.Request) {
		fmt.Fprintln(response, "oooOK")
	})

	// Register a named handler for GET requests.
	http.HandleFunc("GET /api/users", getUsers)

	fmt.Println("Server running on :8080")

	// Start the server. nil means use Go's default HTTP router.
	// log.Fatal prints an error and terminates the program if the server fails.
	log.Fatal(http.ListenAndServe(":8080", nil))
}