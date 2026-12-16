package main

import (
	"database/sql"
	"testing"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// setupTestDB points the global db at a fresh in-memory SQLite database for
// the duration of the test. The pool is pinned to one connection because an
// in-memory database lives inside a single connection (and because production
// uses the same limit).
func setupTestDB(t *testing.T) {
	t.Helper()
	previous := db

	sqlDB, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	sqlDB.SetMaxOpenConns(1)
	sqlDB.SetMaxIdleConns(1)

	gdb, err := gorm.Open(sqlite.Dialector{Conn: sqlDB}, &gorm.Config{
		Logger:                 logger.Default.LogMode(logger.Silent),
		SkipDefaultTransaction: true,
	})
	if err != nil {
		sqlDB.Close()
		t.Fatal(err)
	}

	db = gdb
	t.Cleanup(func() {
		sqlDB.Close()
		db = previous
	})
}
