package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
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

	_, err = db.Exec(
		"INSERT INTO users (username, email, first_name, last_name, dob) VALUES (?, ?, ?, ?, ?)",
		"test",
		"test@slekrj.com",
		"testname",
		"testlastname",
		"testdob",
	)

	if err != nil {
		t.Fatal(err)
	}

	//prepare fake post request and response receiver
	router := gin.New()
	router.POST("/api/users", createUser)

	request := httptest.NewRequest(
		http.MethodPost,
		"/api/users",
		strings.NewReader(
			`{"username": "test", "email": "hie@er.com", "firstname": "hieu", "lastname": "plahm", "dob": "01/10/1991"}`,
		),
	)
	request.Header.Set("Content-Type", "application/json") //because createUser() expects JSON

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
			`{"username": "test", "email": "test@slekrj.com", "firstname": "hieu", "lastname": "plahm", "dob": "01/10/1991"}`,
		),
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

	if _, err = db.Exec(
		`INSERT INTO users (id, username, email, first_name, last_name, dob)
		VALUES (1, 'jsmith', 'john.smith@example.com', 'John', 'Smith', '1992-03-14')`,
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
	if _, err = db.Exec(
		`INSERT INTO users (id, username, email, first_name, last_name, dob) VALUES
		(1, 'jsmith', 'john.smith@example.com', 'John', 'Smith', '1992-03-14'),
		(2, 'ajones', 'alice.jones@example.com', 'Alice', 'Jones', '1992-12-24')`,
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
