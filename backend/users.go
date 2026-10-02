package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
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
func getUsers(c *gin.Context) {
	rows, err := db.Query(
		"SELECT id, username, email FROM users",
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to get users",
		})
		return
	}

	defer rows.Close()

	users := []User{}

	for rows.Next() {
		var user User

		err := rows.Scan(
			&user.ID,
			&user.Username,
			&user.Email,
		)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to read user",
			})
			return
		}

		users = append(users, user)
	}

	err = rows.Err()

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to read user",
		})
		return
	}

	if len(users) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"message": "No users found"})
		return
	}

	c.JSON(http.StatusOK, users)
}

// Handles POST /api/users and inserts a new user into the database.
func createUser(c *gin.Context) {
	var user User

	// Read JSON request body into user.
	if err := c.ShouldBindJSON(&user); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid request body",
		})
		return
	}

	_, err := db.Exec(
		"INSERT INTO users (username, email) VALUES (?, ?)",
		user.Username,
		user.Email,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to create user",
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "User created",
	})
}
