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
