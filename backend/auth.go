package main

import (
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type LoginRequest struct {
	Email    string `json:"email" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func handleLogin(ctx *gin.Context) {
	// --- Read the login request ---

	var request LoginRequest

	// Reject missing fields or invalid JSON.
	if err := ctx.ShouldBindJSON(&request); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{
			"error": "Email and password are required",
		})
		return
	}

	// --- Find the user ---

	var user User
	var passwordHash string

	// Find the account and read its password hash.
	err := db.QueryRow(
		"SELECT id, username, email, password_hash, first_name, last_name, dob FROM users WHERE email = ?",
		request.Email,
	).Scan(&user.ID, &user.Username, &user.Email, &passwordHash, &user.FirstName, &user.LastName, &user.DOB)

	// Reject an email that doesn't belong to an account.
	if errors.Is(err, sql.ErrNoRows) {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Invalid email or password",
		})
		return
	}

	// Handle other database errors.
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to log in",
		})
		return
	}

	// --- Check the password ---

	// Check the submitted password against the stored hash.
	if err := bcrypt.CompareHashAndPassword(
		[]byte(passwordHash),
		[]byte(request.Password),
	); err != nil {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Invalid email or password",
		})
		return
	}

	// --- Create the login token ---

	// Create 32 random bytes for the login token.
	tokenBytes := make([]byte, 32)
	if _, err := rand.Read(tokenBytes); err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to log in",
		})
		return
	}

	// Convert the token to text so it can be stored in a cookie.
	token := hex.EncodeToString(tokenBytes)

	// --- Hash and save the token ---

	// Store only a hash of the token in the database.
	tokenHash := sha256.Sum256([]byte(token))
	tokenHashText := hex.EncodeToString(tokenHash[:])

	// Keep this login valid for 2 hours.
	expiresAt := time.Now().Add(2 * time.Hour)

	_, err = db.Exec(
		"INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
		tokenHashText,
		user.ID,
		expiresAt.Unix(),
	)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to log in",
		})
		return
	}

	// --- Set the login cookie ---

	// Set-Cookie tells the browser to save the login token.
	http.SetCookie(ctx.Writer, &http.Cookie{
		Name:     "auth_token",
		Value:    token,
		Path:     "/",
		Expires:  expiresAt,
		HttpOnly: true,
		Secure:   false,                // Use true when we enable HTTPS.
		SameSite: http.SameSiteLaxMode, // Restrict sending this cookie with requests from other sites.
	})

	// --- Return user details ---

	// Let the frontend update its logged-in state.
	ctx.JSON(http.StatusOK, gin.H{
		"id":        user.ID,
		"username":  user.Username,
		"email":     user.Email,
		"firstname": user.FirstName,
		"lastname":  user.LastName,
		"dob":       user.DOB,
	})
}

// handleLogout invalidates the session and clears the browser's login cookie.
func handleLogout(ctx *gin.Context) {
	token, err := ctx.Cookie("auth_token")

	// No cookie means there is no session token to revoke.
	if err == nil && token != "" {
		tokenHash := sha256.Sum256([]byte(token))
		tokenHashText := hex.EncodeToString(tokenHash[:])

		_, err := db.Exec(
			"DELETE FROM auth_sessions WHERE token_hash = ?",
			tokenHashText,
		)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to log out",
			})
			return
		}
	}

	// Match the login cookie's name and path, then expire it.
	http.SetCookie(ctx.Writer, &http.Cookie{
		Name:     "auth_token",
		Value:    "",
		Path:     "/",
		Expires:  time.Unix(1, 0),
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   false, // Match login; use true with HTTPS.
		SameSite: http.SameSiteLaxMode,
	})

	ctx.Status(http.StatusNoContent)
}

// requireAuth checks the login cookie before allowing access to a protected route.
// It hashes the token and looks for a matching, unexpired login in auth_sessions.
// If valid, it passes the user ID to the next handler. Otherwise, it rejects the request.
func requireAuth(ctx *gin.Context) {
	// --- Read the login cookie ---

	token, err := ctx.Cookie("auth_token")
	if err != nil || token == "" {
		ctx.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
			"error": "Please log in",
		})
		return
	}

	// --- Find a valid login ---

	// Hash the cookie's token to match the value saved during login.
	tokenHash := sha256.Sum256([]byte(token))
	tokenHashText := hex.EncodeToString(tokenHash[:])

	var userID int
	err = db.QueryRow(
		"SELECT user_id FROM auth_sessions WHERE token_hash = ? AND expires_at > ?",
		tokenHashText,
		time.Now().Unix(),
	).Scan(&userID)

	// Reject tokens that don't exist or have expired.
	if errors.Is(err, sql.ErrNoRows) {
		ctx.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
			"error": "Please log in",
		})
		return
	}

	if err != nil {
		ctx.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to check login",
		})
		return
	}

	// --- Continue as the logged-in user ---

	// Make the user ID available to the next handler.
	ctx.Set("user_id", userID)
	ctx.Next()
}

// handleCurrentUser returns the account details for the user identified by requireAuth.
func handleCurrentUser(ctx *gin.Context) {
	userID := ctx.GetInt("user_id")

	var user User
	err := db.QueryRow(
		"SELECT id, username, email, first_name, last_name, dob FROM users WHERE id = ?",
		userID,
	).Scan(&user.ID, &user.Username, &user.Email, &user.FirstName, &user.LastName, &user.DOB)

	// The account may have been deleted since the login was created.
	if errors.Is(err, sql.ErrNoRows) {
		ctx.JSON(http.StatusUnauthorized, gin.H{
			"error": "Please log in",
		})
		return
	}

	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to get current user",
		})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{
		"id":        user.ID,
		"username":  user.Username,
		"email":     user.Email,
		"firstname": user.FirstName,
		"lastname":  user.LastName,
		"dob":       user.DOB,
	})
}
