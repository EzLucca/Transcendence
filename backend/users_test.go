package main

import (
	"database/sql"
	"log"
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
		log.Fatal(err)
	}

	db = testDb
	defer db.Close()

	_, err = db.Exec(`
			CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			username TEXT NOT NULL UNIQUE,
			email TEXT NOT NULL UNIQUE
		);`)

	if err != nil {
		log.Fatal(err)
	}

	_, err = db.Exec("INSERT INTO users (username, email) VALUES (?, ?)",
		"test1",
		"test1@mail.com",
	)

	//prepare fake post request and response receiver
	router := gin.New()
	router.POST("/api/users", createUser)

	request := httptest.NewRequest(
		http.MethodPost,
		"/api/users",
		strings.NewReader(
			`{"username":"test1","email":"different@mail.com"}`,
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
	requestNew := httptest.NewRequest(
		http.MethodPost,
		"/api/users",
		strings.NewReader(`{"username":"different","email":"test1@mail.com"}`),
	)
	requestNew.Header.Set("Content-Type", "application/json")

	responseNew := httptest.NewRecorder()

	router.ServeHTTP(responseNew, requestNew)

	if response.Code != http.StatusConflict {
		t.Errorf("expected %d, got %d", http.StatusConflict, response.Code)
	}

	var expected string = `{"error":"Email already exists"}`
	if response.Body.String() != expectedString {
		t.Errorf("expected %s, got %s", expected, responseNew.Body.String())
	}
}
