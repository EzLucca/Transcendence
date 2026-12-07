package main

import (
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// Create a temporary database and account for each login test.
func setupLoginTest(t *testing.T) *gin.Engine {
	t.Helper()

	testDB, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}

	testDB.SetMaxOpenConns(1)

	previousDB := db
	db = testDB
	t.Cleanup(func() {
		testDB.Close()
		db = previousDB
	})

	for _, query := range create_queries {
		if _, err := db.Exec(query); err != nil {
			t.Fatal(err)
		}
	}

	// MinCost keeps password hashing fast during test setup.
	hash, err := bcrypt.GenerateFromPassword(
		[]byte("TestPassword123!"),
		bcrypt.MinCost,
	)
	if err != nil {
		t.Fatal(err)
	}

	_, err = db.Exec(
		"INSERT INTO users (id, username, email, first_name, last_name, dob, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)",
		1,
		"alice",
		"alice@example.com",
		"yuan",
		"zhang",
		"2001-01-10",
		string(hash),
	)
	if err != nil {
		t.Fatal(err)
	}

	router := gin.New()
	router.POST("/api/auth/login", handleLogin)
	router.GET("/api/auth/me", requireAuth, handleCurrentUser)
	return router
}

func TestLoginCreatesSession(t *testing.T) {
	router := setupLoginTest(t)

	request := httptest.NewRequest(
		http.MethodPost,
		"/api/auth/login",
		strings.NewReader(
			`{"email":"alice@example.com","password":"TestPassword123!"}`,
		),
	)
	request.Header.Set("Content-Type", "application/json")

	// Record the expected expiry range around the request.
	earliestExpiry := time.Now().Add(2 * time.Hour).Unix()

	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	latestExpiry := time.Now().Add(2 * time.Hour).Unix()

	if response.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s",
			response.Code, response.Body.String())
	}

	// Check that the response identifies the correct user.
	var user User
	if err := json.Unmarshal(response.Body.Bytes(), &user); err != nil {
		t.Fatal(err)
	}

	if user.ID != 1 ||
		user.Username != "alice" ||
		user.Email != "alice@example.com" {
		t.Errorf("unexpected user details: %+v", user)
	}

	// Find the login cookie sent by the backend.
	var cookie *http.Cookie
	for _, candidate := range response.Result().Cookies() {
		if candidate.Name == "auth_token" {
			cookie = candidate
			break
		}
	}

	if cookie == nil || cookie.Value == "" {
		t.Fatal("expected a login cookie containing a token")
	}

	if !cookie.HttpOnly {
		t.Error("login cookie must be HTTP-only")
	}

	if cookie.Path != "/" {
		t.Errorf("expected cookie path /, got %q", cookie.Path)
	}

	if cookie.SameSite != http.SameSiteLaxMode {
		t.Error("expected SameSite=Lax")
	}

	// The cookie's token must match a saved login through its hash.
	hash := sha256.Sum256([]byte(cookie.Value))
	hashText := hex.EncodeToString(hash[:])

	var userID int
	var expiresAt int64
	err := db.QueryRow(
		"SELECT user_id, expires_at FROM auth_sessions WHERE token_hash = ?",
		hashText,
	).Scan(&userID, &expiresAt)
	if err != nil {
		t.Fatalf("failed to find the saved login: %v", err)
	}

	if userID != 1 {
		t.Errorf("expected user ID 1, got %d", userID)
	}

	if expiresAt < earliestExpiry || expiresAt > latestExpiry {
		t.Error("login must expire two hours after creation")
	}

	if expiresAt != cookie.Expires.Unix() {
		t.Error("database and cookie expiry must match")
	}

	// Credentials and login tokens must not appear in the JSON response.
	var body map[string]json.RawMessage
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}

	for _, field := range []string{"password", "password_hash", "token", "token_hash"} {
		if _, exists := body[field]; exists {
			t.Errorf("response must not include %q", field)
		}
	}

	var passwordHash string
	err = db.QueryRow(
		"SELECT password_hash FROM users WHERE id = ?",
		1,
	).Scan(&passwordHash)
	if err != nil {
		t.Fatal(err)
	}

	for _, secret := range []string{
		"TestPassword123!",
		passwordHash,
		cookie.Value,
		hashText,
	} {
		if strings.Contains(response.Body.String(), secret) {
			t.Error("response contains a password, token, or hash")
		}
	}
}

func TestLoginRejectsInvalidRequests(t *testing.T) {
	tests := []struct {
		name          string
		body          string
		expectedCode  int
		expectedError string
	}{
		{
			name:          "wrong password",
			body:          `{"email":"alice@example.com","password":"wrongpassword"}`,
			expectedCode:  http.StatusUnauthorized,
			expectedError: "Invalid email or password",
		},
		{
			name:          "unknown email",
			body:          `{"email":"unknown@example.com","password":"TestPassword123!"}`,
			expectedCode:  http.StatusUnauthorized,
			expectedError: "Invalid email or password",
		},
		{
			name:          "missing email",
			body:          `{"password":"TestPassword123!"}`,
			expectedCode:  http.StatusBadRequest,
			expectedError: "Email and password are required",
		},
		{
			name:          "missing password",
			body:          `{"email":"alice@example.com"}`,
			expectedCode:  http.StatusBadRequest,
			expectedError: "Email and password are required",
		},
		{
			name:          "empty email",
			body:          `{"email":"","password":"TestPassword123!"}`,
			expectedCode:  http.StatusBadRequest,
			expectedError: "Email and password are required",
		},
		{
			name:          "empty password",
			body:          `{"email":"alice@example.com","password":""}`,
			expectedCode:  http.StatusBadRequest,
			expectedError: "Email and password are required",
		},
		{
			name:          "invalid JSON",
			body:          `{"email":`,
			expectedCode:  http.StatusBadRequest,
			expectedError: "Email and password are required",
		},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			router := setupLoginTest(t)

			request := httptest.NewRequest(
				http.MethodPost,
				"/api/auth/login",
				strings.NewReader(test.body),
			)
			request.Header.Set("Content-Type", "application/json")

			response := httptest.NewRecorder()
			router.ServeHTTP(response, request)

			if response.Code != test.expectedCode {
				t.Fatalf("expected %d, got %d: %s",
					test.expectedCode,
					response.Code,
					response.Body.String())
			}

			var body struct {
				Error string `json:"error"`
			}
			if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
				t.Fatal(err)
			}

			if body.Error != test.expectedError {
				t.Errorf("expected error %q, got %q",
					test.expectedError, body.Error)
			}

			// Failed login must not set a cookie.
			if len(response.Header().Values("Set-Cookie")) != 0 {
				t.Error("failed login must not set a cookie")
			}

			// Failed login must not create a database login.
			var count int
			if err := db.QueryRow(
				"SELECT COUNT(*) FROM auth_sessions",
			).Scan(&count); err != nil {
				t.Fatal(err)
			}

			if count != 0 {
				t.Errorf("expected no login sessions, got %d", count)
			}
		})
	}
}

func TestGetCurrentUser(t *testing.T) {
	tests := []struct {
		name          string
		token         string
		createSession bool
		lifetime      time.Duration
		expectedCode  int
	}{
		{
			name:         "missing cookie",
			expectedCode: http.StatusUnauthorized,
		},
		{
			name:         "invalid token",
			token:        "unknown-token",
			expectedCode: http.StatusUnauthorized,
		},
		{
			name:          "expired login",
			token:         "expired-token",
			createSession: true,
			lifetime:      -time.Hour,
			expectedCode:  http.StatusUnauthorized,
		},
		{
			name:          "valid login",
			token:         "valid-token",
			createSession: true,
			lifetime:      time.Hour,
			expectedCode:  http.StatusOK,
		},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			router := setupLoginTest(t)

			// Save a login when the case needs one.
			if test.createSession {
				hash := sha256.Sum256([]byte(test.token))
				hashText := hex.EncodeToString(hash[:])

				_, err := db.Exec(
					"INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
					hashText,
					1,
					time.Now().Add(test.lifetime).Unix(),
				)
				if err != nil {
					t.Fatal(err)
				}
			}

			request := httptest.NewRequest(
				http.MethodGet,
				"/api/auth/me",
				nil,
			)

			// Send the cookie as a browser would.
			if test.token != "" {
				request.AddCookie(&http.Cookie{
					Name:  "auth_token",
					Value: test.token,
				})
			}

			response := httptest.NewRecorder()
			router.ServeHTTP(response, request)

			if response.Code != test.expectedCode {
				t.Fatalf("expected %d, got %d: %s",
					test.expectedCode,
					response.Code,
					response.Body.String())
			}

			if test.expectedCode == http.StatusUnauthorized {
				var body struct {
					Error string `json:"error"`
				}
				if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
					t.Fatal(err)
				}

				if body.Error != "Please log in" {
					t.Errorf("unexpected error: %q", body.Error)
				}
				return
			}

			// A valid login must return the correct account.
			var user User
			if err := json.Unmarshal(response.Body.Bytes(), &user); err != nil {
				t.Fatal(err)
			}

			if user.ID != 1 ||
				user.Username != "alice" ||
				user.Email != "alice@example.com" {
				t.Errorf("unexpected user details: %+v", user)
			}
		})
	}
}
