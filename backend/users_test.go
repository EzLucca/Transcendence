package main

import (
	"database/sql"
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
