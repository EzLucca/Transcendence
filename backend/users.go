package main

import (
	"errors"
	"log"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"unicode"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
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

// CreateUserRequest holds the same fields, plus the password submitted during signup.
type CreateUserRequest struct {
	User
	Password string `json:"password" binding:"required"`
}

// HTTP handler for GET /api/users.
// response: Used to construct the HTTP response.
// request: Pointer containing information about the incoming request.
func getUsers(ctx *gin.Context) {
	users := []User{}
	if err := db.Model(&UserRecord{}).
		Select("id", "username", "email").
		Scan(&users).Error; err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to get users",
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

	record := UserRecord{
		Username:     user.Username,
		FirstName:    user.FirstName,
		LastName:     user.LastName,
		DOB:          user.DOB,
		Email:        user.Email,
		PasswordHash: string(passwordHash),
	}

	if err := db.Create(&record).Error; err != nil {
		msg := err.Error()
		switch {
		case strings.Contains(msg, "users.username"):
			ctx.JSON(http.StatusConflict, gin.H{"error": "Username already exists"})
		case strings.Contains(msg, "users.email"):
			ctx.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
		default:
			log.Printf("err: %v", err)
			if strings.Contains(msg, "constraint failed") {
				ctx.JSON(http.StatusInternalServerError, gin.H{"error": "sqlite error"})
			} else {
				ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			}
		}
		return
	}

	ctx.JSON(http.StatusCreated, gin.H{
		"id":        record.ID,
		"username":  record.Username,
		"email":     record.Email,
		"firstname": record.FirstName,
		"lastname":  record.LastName,
		"dob":       record.DOB,
	})
}

func getUser(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil || id <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var user User
	err = db.Table("users").
		Select("id", "username", "first_name", "last_name").
		Where("id = ?", id).
		Take(&user).Error

	if errors.Is(err, gorm.ErrRecordNotFound) {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	if err != nil {
		log.Printf("err: %v", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"id":        user.ID,
		"username":  user.Username,
		"firstname": user.FirstName,
		"lastname":  user.LastName,
	})
}

func getUserAvailability(ctx *gin.Context) {
	id, _ := strconv.Atoi(ctx.Param("id")) // current behavior: invalid IDs become 0 -> 404

	rows := []UserAvailabilityView{}
	if err := db.Where("user_id = ?", id).Find(&rows).Error; err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to read user_availability",
		})
		return
	}

	if len(rows) == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"message": "No result found"})
		return
	}

	ctx.JSON(http.StatusOK, rows)
}

func getUserSport(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil || id <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	rows := []UserSportView{}
	if err := db.Where("user_id = ?", id).Find(&rows).Error; err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to read user_availability",
		})
		return
	}

	if len(rows) == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"message": "No result found"})
		return
	}

	ctx.JSON(http.StatusOK, rows)
}

func deleteUser(ctx *gin.Context) {
	id, err := strconv.Atoi(ctx.Param("id"))
	// validate the requested id
	if err != nil || id <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Execute the delete of the requested id
	res := db.Delete(&UserRecord{}, id)
	if res.Error != nil {
		log.Printf("err: %v", res.Error)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete user"})
		return
	}

	// RowsAffected returns how many rows were deleted. If 0 was deleted means that no user found
	if res.RowsAffected == 0 {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "User deleted"})
}
