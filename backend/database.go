package main

import (
	"database/sql"
	"log"

	// The underscore means we import the package for its side effects.
	// We don't call sqlite functions directly; it registers itself
	// as a driver for Go's database/sql package.
	_ "modernc.org/sqlite"
)

// *sql.DB is a pointer to Go's database handle.
// We'll use this variable throughout our backend.
var db *sql.DB

func initDatabase() {
	var err error

	// Open creates a database connection.
	// "sqlite" specifies which database driver we're using.
	db, err = sql.Open("sqlite", "/data/users.db")
	if err != nil {
		log.Fatal("Failed to open database:", err)
	}

	// Raw SQL for creating our users table.
	// Backticks in Go allow multi-line strings.
	createTable := `
		CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			username TEXT NOT NULL UNIQUE,
			email TEXT NOT NULL UNIQUE
		);
	`

	// Exec executes SQL that doesn't return rows.
	// The _ means we're intentionally ignoring the first return value.
	_, err = db.Exec(createTable)
	if err != nil {
		log.Fatal("Failed to create users table:", err)
	}

	log.Println("Database initialized")
}
