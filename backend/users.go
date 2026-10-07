package main

import (
	"errors"
	"log"
	"net/http"
	"net/mail"
	"strings"
	"unicode"

	"github.com/gin-gonic/gin"
	sqlite "modernc.org/sqlite"
)

// Structs work similarly to C/C++.
// Capitalized fields are exported (accessible from other packages).
// JSON tags define the field names when converted to JSON.
type User struct {
	ID       int    `json:"id"`
	Username string `json:"username" binding:"required"`
	Email    string `json:"email" binding:"required"`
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

	// parse email
	{
		if user.Email == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Empty email"})
			return
		}

		_, err := mail.ParseAddress(user.Email)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid email"})
			return
		}

		// check white space
		for _, char := range user.Email {
			if unicode.IsSpace(char) {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Email contains white spaces"})
				return
			}
		}

		at_loc := strings.IndexByte(user.Email, '@')
		dot_loc := strings.IndexByte(user.Email, '.')

		// expecting x@y.z format
		if at_loc < 0 || dot_loc < 0 || dot_loc == len(user.Email)-1 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Unexpected email format"})
			return
		}

		{
			domain := user.Email[at_loc+1:]
			dot_loc := strings.IndexByte(domain, '.')

			if dot_loc < 0 {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Unexpected email format"})
				return
			}
		}
	}

	_, err := db.Exec(
		"INSERT INTO users (username, email) VALUES (?, ?)",
		user.Username,
		user.Email,
	)

	if err != nil {
		var sqliteErr *sqlite.Error
		// errors.As checks whether err is or contains, a *sqlite.Error
		if errors.As(err, &sqliteErr) {
			var errText string = sqliteErr.Error()
			if strings.Contains(errText, "users.username (2067)") {
				c.JSON(http.StatusConflict, gin.H{"error": "Username already exists"})
			} else if strings.Contains(errText, "users.email (2067)") {
				c.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "sqlite error"})
			}
			return
		}
		// failed for reason other than sqlite error
		log.Printf("err: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to create user",
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "User created",
	})
}
