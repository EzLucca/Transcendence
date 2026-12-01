package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func TestCreateDuplicateUsers(t *testing.T) {
	//1.ARRANGE set up database and request

	testDb, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}

	db = testDb
	defer db.Close()

	_, err = db.Exec(create_queries[users])

	if err != nil {
		t.Fatal(err)
	}

	// Give the test user a password hash, as required by the database.
	// MinCost keeps hashing fast for test setup.
	passwordHash, err := bcrypt.GenerateFromPassword(
		[]byte("TestPassword123!"),
		bcrypt.MinCost,
	)
	if err != nil {
		t.Fatal(err)
	}

	_, err = db.Exec(
		"INSERT INTO users (username, email, first_name, last_name, dob, password_hash) VALUES (?, ?, ?, ?, ?, ?)",
		"test",
		"test@slekrj.com",
		"testname",
		"testlastname",
		"testdob",
		string(passwordHash),
	)
	if err != nil {
		t.Fatal(err)
	}

	//prepare fake post request and response receiver
	router := gin.New()
	router.POST("/api/users", handleRegistration)

	request := httptest.NewRequest(
		http.MethodPost,
		"/api/users",
		strings.NewReader(
			`{"username": "test", "email": "hie@er.com", "firstname": "hieu", "lastname": "plahm", "dob": "01/10/1991", "password": "TestPassword123!"}`),
	)
	request.Header.Set("Content-Type", "application/json") //because handleRegistration() expects JSON

	response := httptest.NewRecorder()

	//2. ACT
	router.ServeHTTP(response, request)

	//3. ASSERT

	if response.Code != http.StatusConflict {
		t.Errorf("expected %d, got %d", http.StatusConflict, response.Code)
	}

	var expectedString string = `{"error":"Username already exists"}`
	if response.Body.String() != expectedString {
		t.Errorf("expected %s, got %s", expectedString, response.Body.String())
	}

	//Test for duplicate email, same as above
	request = httptest.NewRequest(
		http.MethodPost,
		"/api/users",
		strings.NewReader(
			`{"username": "differentuser", "email": "test@slekrj.com", "firstname": "hieu", "lastname": "plahm", "dob": "01/10/1991", "password": "TestPassword123!"}`),
	)
	request.Header.Set("Content-Type", "application/json")

	response = httptest.NewRecorder()

	router.ServeHTTP(response, request)

	if response.Code != http.StatusConflict {
		t.Errorf("expected %d, got %d", http.StatusConflict, response.Code)
	}

	var expected string = `{"error":"Email already exists"}`
	if response.Body.String() != expected {
		t.Errorf("expected %s, got %s", expected, response.Body.String())
	}
}

func TestCreateUserStoresPasswordHash(t *testing.T) {
	testDb, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}

	db = testDb
	defer db.Close()

	if _, err := db.Exec(create_queries[users]); err != nil {
		t.Fatal(err)
	}

	router := gin.New()
	router.POST("/api/users", handleRegistration)

	request := httptest.NewRequest(
		http.MethodPost,
		"/api/users",
		strings.NewReader(
			`{"username":"alice","email":"alice@example.com","firstname":"Alice","lastname":"Jones","dob":"1995-07-22","password":"TestPassword123!"}`,
		),
	)
	request.Header.Set("Content-Type", "application/json")

	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	if response.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d: %s", response.Code, response.Body.String())
	}

	// Check that the saved hash matches the submitted password.
	var storedHash string
	err = db.QueryRow(
		"SELECT password_hash FROM users WHERE email = ?",
		"alice@example.com",
	).Scan(&storedHash)
	if err != nil {
		t.Fatal(err)
	}

	if err := bcrypt.CompareHashAndPassword(
		[]byte(storedHash),
		[]byte("TestPassword123!"),
	); err != nil {
		t.Fatalf("stored hash does not match the password: %v", err)
	}

	// Neither the password nor its hash should be returned to the frontend.
	var body map[string]json.RawMessage
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}

	for _, field := range []string{"password", "password_hash"} {
		if _, exists := body[field]; exists {
			t.Errorf("response must not include %q", field)
		}
	}

	if strings.Contains(response.Body.String(), "TestPassword123!") ||
		strings.Contains(response.Body.String(), storedHash) {
		t.Error("response contains the password or its hash")
	}
}

func TestCreateUserRejectsInvalidPasswords(t *testing.T) {
	tests := []struct {
		name     string
		password string
		omit     bool
	}{
		{name: "missing password", omit: true},
		{name: "empty password", password: ""},
		{name: "short password", password: "short"},
		{name: "over 72 bytes", password: strings.Repeat("a", 73)},
		// Four characters, even though they use eight bytes.
		{name: "short unicode password", password: "ääää"},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			testDb, err := sql.Open("sqlite", ":memory:")
			if err != nil {
				t.Fatal(err)
			}

			db = testDb
			defer db.Close()

			if _, err := db.Exec(create_queries[users]); err != nil {
				t.Fatal(err)
			}

			body := map[string]string{
				"username":  "alice",
				"email":     "alice@example.com",
				"firstname": "Alice",
				"lastname":  "Jones",
				"dob":       "1995-07-22",
			}
			if !test.omit {
				body["password"] = test.password
			}

			// Encode the request so each case can supply a different password.
			payload, err := json.Marshal(body)
			if err != nil {
				t.Fatal(err)
			}

			router := gin.New()
			router.POST("/api/users", handleRegistration)

			request := httptest.NewRequest(
				http.MethodPost,
				"/api/users",
				strings.NewReader(string(payload)),
			)
			request.Header.Set("Content-Type", "application/json")

			response := httptest.NewRecorder()
			router.ServeHTTP(response, request)

			if response.Code != http.StatusBadRequest {
				t.Fatalf("expected 400, got %d: %s",
					response.Code, response.Body.String())
			}

			// Rejected requests must not create a user.
			var count int
			if err := db.QueryRow("SELECT COUNT(*) FROM users").Scan(&count); err != nil {
				t.Fatal(err)
			}
			if count != 0 {
				t.Errorf("expected no users, got %d", count)
			}
		})
	}
}

func TestGetUser(t *testing.T) {
	// 1. ARRANGE — in-memory DB, users table, one known row
	testDb, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	// An in-memory SQLite database lives inside a single connection.
	// Pin the pool to one connection so every query sees the same data.
	testDb.SetMaxOpenConns(1)

	db = testDb
	defer db.Close()

	if _, err = db.Exec(create_queries[users]); err != nil {
		t.Fatal(err)
	}

	// Registration now requires a password hash on every user row.
	passwordHash, err := bcrypt.GenerateFromPassword(
		[]byte("TestPassword123!"),
		bcrypt.MinCost,
	)
	if err != nil {
		t.Fatal(err)
	}

	if _, err = db.Exec(
		`INSERT INTO users (id, username, email, first_name, last_name, dob, password_hash)
		 VALUES (1, 'jsmith', 'john.smith@example.com', 'John', 'Smith', '1992-03-14', ?)`,
		string(passwordHash),
	); err != nil {
		t.Fatal(err)
	}

	router := gin.New()
	router.GET("/api/users/:id", getUser)

	// 2. ACT + 3. ASSERT — one subtest per case
	tests := []struct {
		name       string
		id         string
		wantStatus int
		wantBody   string // exact JSON body, used for error cases
		wantUser   *User  // decoded struct, used for the success case
	}{
		{
			name:       "existing user",
			id:         "1",
			wantStatus: http.StatusOK,
			wantUser: &User{
				ID: 1, Username: "jsmith", Email: "john.smith@example.com",
				FirstName: "John", LastName: "Smith", DOB: "1992-03-14",
			},
		},
		{
			name:       "unknown user",
			id:         "999",
			wantStatus: http.StatusNotFound,
			wantBody:   `{"error":"User not found"}`,
		},
		{
			name:       "non-numeric id",
			id:         "abc",
			wantStatus: http.StatusBadRequest,
			wantBody:   `{"error":"Invalid user ID"}`,
		},
		{
			name:       "zero id",
			id:         "0",
			wantStatus: http.StatusBadRequest,
			wantBody:   `{"error":"Invalid user ID"}`,
		},
		{
			name:       "negative id",
			id:         "-1",
			wantStatus: http.StatusBadRequest,
			wantBody:   `{"error":"Invalid user ID"}`,
		},
		{
			name:       "overflow id",
			id:         "99999999999999999999",
			wantStatus: http.StatusBadRequest,
			wantBody:   `{"error":"Invalid user ID"}`,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodGet, "/api/users/"+tc.id, nil)
			response := httptest.NewRecorder()

			router.ServeHTTP(response, request)

			if response.Code != tc.wantStatus {
				t.Fatalf("expected status %d, got %d (body: %s)",
					tc.wantStatus, response.Code, response.Body.String())
			}

			if tc.wantUser != nil {
				var got User
				if err := json.NewDecoder(response.Body).Decode(&got); err != nil {
					t.Fatalf("failed to decode response: %v", err)
				}
				if got != *tc.wantUser {
					t.Errorf("expected user %+v, got %+v", *tc.wantUser, got)
				}
				return
			}

			if got := response.Body.String(); got != tc.wantBody {
				t.Errorf("expected body %s, got %s", tc.wantBody, got)
			}
		})
	}
}

func TestDeleteUser(t *testing.T) {
	testDb, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	testDb.SetMaxOpenConns(1) // in-memory DB lives in one connection
	db = testDb
	defer db.Close()

	if _, err = db.Exec(create_queries[users]); err != nil {
		t.Fatal(err)
	}
	passwordHash, err := bcrypt.GenerateFromPassword([]byte("TestPassword123!"), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = db.Exec(
		`INSERT INTO users (id, username, email, first_name, last_name, dob, password_hash) VALUES
		(1, 'jsmith', 'john.smith@example.com', 'John', 'Smith', '1992-03-14', ?),
		(2, 'ajones', 'alice.jones@example.com', 'Alice', 'Jones', '1992-12-24', ?)`,
		string(passwordHash), string(passwordHash),
	); err != nil {
		t.Fatal(err)
	}

	router := gin.New()
	router.DELETE("/api/users/:id", deleteUser)
	router.GET("/api/users", getUsers)

	// 2. ACT + 3. ASSERT — run in order; "existing user" mutates the fixture.
	tests := []struct {
		name       string
		id         string
		wantStatus int
		wantBody   string
	}{
		{"non-numeric id", "abc", http.StatusBadRequest, `{"error":"Invalid user ID"}`},
		{"zero id", "0", http.StatusBadRequest, `{"error":"Invalid user ID"}`},
		{"negative id", "-1", http.StatusBadRequest, `{"error":"Invalid user ID"}`},
		{"overflow id", "99999999999999999999", http.StatusBadRequest, `{"error":"Invalid user ID"}`},
		{"unknown user", "999", http.StatusNotFound, `{"error":"User not found"}`},
		{"existing user", "1", http.StatusOK, `{"message":"User deleted"}`},
		{"already deleted user", "1", http.StatusNotFound, `{"error":"User not found"}`},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodDelete, "/api/users/"+tc.id, nil)
			response := httptest.NewRecorder()

			router.ServeHTTP(response, request)

			if response.Code != tc.wantStatus {
				t.Fatalf("expected status %d, got %d (body: %s)",
					tc.wantStatus, response.Code, response.Body.String())
			}
			if got := response.Body.String(); got != tc.wantBody {
				t.Errorf("expected body %s, got %s", tc.wantBody, got)
			}
		})
	}

	// The row is really gone from the DB...
	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM users WHERE id = 1").Scan(&count); err != nil {
		t.Fatal(err)
	}
	if count != 0 {
		t.Errorf("expected user 1 to be deleted, but it is still in the database")
	}

	// ...and GET /api/users no longer lists them, while user 2 survives.
	request := httptest.NewRequest(http.MethodGet, "/api/users", nil)
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	if response.Code != http.StatusOK {
		t.Fatalf("expected 200 from GET /api/users, got %d (body: %s)",
			response.Code, response.Body.String())
	}

	var users []User
	if err := json.NewDecoder(response.Body).Decode(&users); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}
	if len(users) != 1 || users[0].ID != 2 || users[0].Username != "ajones" {
		t.Errorf("expected only user 2 (ajones), got %+v", users)
	}
}
