package main

import (
	"database/sql"
	"errors"
	"golang.org/x/crypto/bcrypt"
	"log"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"unicode"

	"github.com/gin-gonic/gin"
	sqlite "modernc.org/sqlite"
)

// User holds user information we can return to the frontend.
type User struct {
	ID        int    `json:"id"`
	Username  string `json:"username"   binding:"required"`
	Email     string `json:"email"      binding:"required"`
	FirstName string `json:"firstname"  binding:"required"`
	LastName  string `json:"lastname"   binding:"required"`
	DOB       string `json:"dob"        binding:"required"`
}

type User_Availability struct {
	ID           int    `json:"user_id"`
	Username     string `json:"user_name" binding:"required"`
	DayOfTheWeek string `json:"day" binding:"required"`
	SlotID       int    `json:"slot_id" binding:"required"`
	StartTime    string `json:"start_time" binding:"required"`
	EndTime      string `json:"end_time" binding:"required"`
}

type User_Sport struct {
	ID        int    `json:"user_id"`
	Username  string `json:"user_name" binding:"required"`
	SportName string `json:"sport_name" binding:"required"`
}

// CreateUserRequest holds the same fields, plus the password submitted during signup.
type CreateUserRequest struct {
	User
	Password string `json:"password" binding:"required"`
}

// HTTP handler for GET /api/users.
// response: Used to construct the HTTP response.
// request: Pointer containing information about the incoming request.
func getUsers(ctx *gin.Context) {
	rows, err := db.Query(
		"SELECT id, username, email FROM users",
	)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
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
			ctx.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to read user",
			})
			return
		}

		users = append(users, user)
	}

	err = rows.Err()

	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to read user",
		})
		return
	}

	if len(users) == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"message": "No users found"})
		return
	}

	ctx.JSON(http.StatusOK, users)
}

/* NOTE(hieu): Handles POST /api/users and inserts a new user into the database. send response with the created user
Examples
```
curl -X POST localhost:8080/api/users -H 'Content-Type: application/json' -d '{"username": "hieu ", "email": "hie@er.com", "firstname": "hieu", "lastname": "plahm", "dob": "01/10/1991"}'
```
*/

func handleRegistration(ctx *gin.Context) {
	var user CreateUserRequest

	// Read JSON request body into user.
	if err := ctx.ShouldBindJSON(&user); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid request body",
		})
		return
	}

	// Validate user fields.
	// TODO: validate inputs more thoroughly. gin does some validation. verify this: https://gin-gonic.com/en/docs/binding/binding-and-validation/
	{
		user.Username = strings.TrimSpace(user.Username)
		user.FirstName = strings.TrimSpace(user.FirstName)
		user.LastName = strings.TrimSpace(user.LastName)
		user.DOB = strings.TrimSpace(user.DOB)

		if user.Username == "" {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Empty username"})
			return
		}

		if user.FirstName == "" || user.LastName == "" || user.DOB == "" {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Missing required fields"})
			return
		}
	}

	// Validate password.
	{
		// Require at least 8 characters.
		if len([]rune(user.Password)) < 8 {
			ctx.JSON(http.StatusBadRequest, gin.H{
				"error": "Password must contain at least 8 characters",
			})
			return
		}

		// Bcrypt can only hash passwords up to 72 bytes.
		if len(user.Password) > 72 {
			ctx.JSON(http.StatusBadRequest, gin.H{
				"error": "Password must not exceed 72 bytes",
			})
			return
		}
	}

	// Validate email.
	{
		if user.Email == "" {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Empty email"})
			return
		}

		_, err := mail.ParseAddress(user.Email)
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid email"})
			return
		}

		// check white space
		for _, char := range user.Email {
			if unicode.IsSpace(char) {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "Email contains white spaces"})
				return
			}
		}

		at_loc := strings.IndexByte(user.Email, '@')
		dot_loc := strings.IndexByte(user.Email, '.')

		// expecting x@y.z format
		if at_loc < 0 || dot_loc < 0 || dot_loc == len(user.Email)-1 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "Unexpected email format"})
			return
		}

		{
			domain := user.Email[at_loc+1:]
			dot_loc := strings.IndexByte(domain, '.')

			if dot_loc < 0 {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "Unexpected email format"})
				return
			}
		}
	}

	// GenerateFromPassword uses bcrypt to turn the password into a hash for storage.
	// During login, CompareHashAndPassword checks a password against that hash.
	// Docs: https://pkg.go.dev/golang.org/x/crypto/bcrypt#GenerateFromPassword
	passwordHash, err := bcrypt.GenerateFromPassword(
		[]byte(user.Password),
		bcrypt.DefaultCost,
	)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to create user",
		})
		return
	}

	result, err := db.Exec(
		"INSERT INTO users (username, email, first_name, last_name, dob, password_hash) VALUES (?, ?, ?, ?, ?, ?)",
		user.Username,
		user.Email,
		user.FirstName,
		user.LastName,
		user.DOB,
		string(passwordHash),
	)

	if err != nil {
		var sqliteErr *sqlite.Error
		// errors.As checks whether err is or contains, a *sqlite.Error
		if errors.As(err, &sqliteErr) {
			var errText string = sqliteErr.Error()
			if strings.Contains(errText, "users.username (2067)") {
				ctx.JSON(http.StatusConflict, gin.H{"error": "Username already exists"})
			} else if strings.Contains(errText, "users.email (2067)") {
				ctx.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
			} else {
				log.Printf("err: %v", err)
				ctx.JSON(http.StatusInternalServerError, gin.H{"error": "sqlite error"})
			}
			return
		}
		// failed for reason other than sqlite error
		log.Printf("err: %v", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to create user",
		})
		return
	}

	id, err := result.LastInsertId()
	if err != nil {
		log.Printf("err: %v", err)
		id = -1
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"id":        id,
		"username":  user.Username,
		"email":     user.Email,
		"firstname": user.FirstName,
		"lastname":  user.LastName,
		"dob":       user.DOB,
	})
}

func getUser(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil || id <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var user User
	err = db.QueryRow(
		"SELECT id, username, email, first_name, last_name, dob FROM users WHERE id = ?",
		id,
	).Scan(&user.ID, &user.Username, &user.Email,
		&user.FirstName, &user.LastName, &user.DOB)

	if errors.Is(err, sql.ErrNoRows) {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	if err != nil {
		log.Printf("err: %v", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	ctx.JSON(http.StatusOK, user)
}

func getUserAvailability(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	user_availability := []User_Availability{}
	rows, err := db.Query(
		"select * FROM user_availability_view WHERE user_id = ?",
		id,
	)
	defer rows.Close()

	for rows.Next() {
		var row User_Availability
		err := rows.Scan(&row.ID, &row.Username, &row.DayOfTheWeek, &row.SlotID, &row.StartTime, &row.EndTime)

		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to read row",
			})
		}
		user_availability = append(user_availability, row)
	}

	err = rows.Err()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to read user_availability",
		})
		return
	}

	if len(user_availability) == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"message": "No result found"})
		return
	}

	ctx.JSON(http.StatusOK, user_availability)
}

func getUserSport(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil || id <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	user_sport := []User_Sport{}
	rows, err := db.Query(
		"select * FROM user_sport_view WHERE user_id = ?",
		id,
	)
	defer rows.Close()

	for rows.Next() {
		var row User_Sport
		err := rows.Scan(&row.ID, &row.Username, &row.SportName)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to read row",
			})
		}
		user_sport = append(user_sport, row)
	}

	err = rows.Err()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to read user_availability",
		})
		return
	}

	if len(user_sport) == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"message": "No result found"})
		return
	}

	ctx.JSON(http.StatusOK, user_sport)
}

func deleteUser(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	// validate the requested id
	if err != nil || id <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Execute the delete of the requested id
	result, err := db.Exec("DELETE FROM users WHERE id = ?", id)

	if err != nil {
		log.Printf("err: %v", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete user"})
		return
	}

	// RowsAffected returns how many rows were deleted. If 0 was deleted means that no user found
	rows, err := result.RowsAffected()
	if err != nil {
		log.Printf("err: %v", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete user"})
		return
	}

	if rows == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "User deleted"})
}
