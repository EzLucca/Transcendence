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

func login(ctx *gin.Context) {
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
		"SELECT id, username, email, password_hash FROM users WHERE email = ?",
		request.Email,
	).Scan(&user.ID, &user.Username, &user.Email, &passwordHash)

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
		Secure:   false, // Use true when we enable HTTPS.
		SameSite: http.SameSiteLaxMode,
	})

	// --- Return user details ---

	// Let the frontend update its logged-in state.
	ctx.JSON(http.StatusOK, gin.H{
		"id":       user.ID,
		"username": user.Username,
		"email":    user.Email,
	})
}
