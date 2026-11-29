package main

import (
	"database/sql"
	"encoding/json"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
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
