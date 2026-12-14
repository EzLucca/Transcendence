package main

import (
	"database/sql"
	"log"
	"os"
	"time"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

const (
	sports int = iota
	user_sports
	users
	friendship
	availability
	time_slot
	sessions
	session_participants
)

// NOTE(hieu): sqlite has _affinity_ instead of types https://sqlite.org/datatype3.html
var create_queries = []string{
	`CREATE TABLE IF NOT EXISTS "sports" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	"name" text not null unique,
	"created_at" numeric
	);`,

	`CREATE TABLE IF NOT EXISTS "user_sports" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	sport_id integer,
	user_id integer,
	FOREIGN key(sport_id) REFERENCES sports(id),
	FOREIGN key(user_id) REFERENCES users(id)
	);
	`,

	`CREATE TABLE IF NOT EXISTS "users" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	"username" text not null unique,
	"first_name" text,
	"last_name" text,
	"dob" text,
	"email" text not null unique,
	"password_hash" text not null,
	"created_at" numeric
	);
	`,
	`CREATE TABLE IF NOT EXISTS "friendship" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	requester_id INTEGER,
	receiver_id INTEGER,
	status TEXT,
	"created_at" NUMERIC,
	"removed_at" NUMERIC,
	FOREIGN key(requester_id) REFERENCES users(id),
	FOREIGN key(receiver_id) REFERENCES users(id),
	unique (requester_id, receiver_id)
	);`,

	`CREATE TABLE IF NOT EXISTS "day_of_the_week" (
	"id" integer PRIMARY KEY,
	"day" string
	);
	`,

	`CREATE TABLE IF NOT EXISTS "availability" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	"day_id" integer,
	user_id integer,
	time_slot_id integer,
	FOREIGN key(user_id) REFERENCES users(id),
	FOREIGN key(day_id) REFERENCES day_of_the_week(id),
	FOREIGN key(time_slot_id) REFERENCES time_slot(id)
	);
	`,
	`CREATE TABLE IF NOT EXISTS "time_slot" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	"start_time" text,
	"end_time" text
	);
	`,
	`CREATE TABLE IF NOT EXISTS "sessions" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	sport_id integer,
	"date" numeric,
	"location" text,
	"duration" numbers,
	FOREIGN key(sport_id) REFERENCES sports(id)
	);
	`,
	`CREATE TABLE IF NOT EXISTS "session_participants" (
	"id" integer PRIMARY KEY AUTOINCREMENT,
	session_id integer,
	participant_id integer,
	FOREIGN key(session_id) REFERENCES sessions(id),
	FOREIGN key(participant_id) REFERENCES users(id)
	);`,
	// auth_sessions keeps track of logged in users.
	// token_hash is a hash of the random token the backend creates after a successful
	// login and sends to the browser in a cookie.
	// The browser sends the token back
	// with later requests so the backend can check which user is logged in.
	`CREATE TABLE IF NOT EXISTS "auth_sessions" (
		"token_hash" text PRIMARY KEY NOT NULL,
		"user_id" integer NOT NULL,
		"expires_at" integer NOT NULL,
		FOREIGN KEY(user_id) REFERENCES users(id)
	);`,
}

var views = []string{
	`create view if not exists user_sport_view as
	select users.id as user_id, users.username as user_name, sports.name as sport_name
	from users join user_sports on users.id = user_sports.user_id
	join sports on user_sports.sport_id = sports.id;
	`,

	`create view if not exists user_availability_view as
	select u.id user_id, u.username, d.day, ts.id slot_id, ts.start_time, ts.end_time
	from availability a
	join time_slot ts on a.time_slot_id = ts.id
	join day_of_the_week d on d.id = a.day_id
	join users u on u.id = a.user_id
	;`,
}

var insert_queries = []string{
	// Development accounts all use password: DevPassword123!
	`INSERT INTO users (id, username, first_name, last_name, dob, email, password_hash, created_at) VALUES
	(1, 'jsmith',  'John',  'Smith',   '1992-03-14', 'john.smith@example.com',  '$2a$10$V.1.4uP1Ayl26yRItMWn2.QFMvsRCGPB7Lk0R0IjNojhebLFuUY0a', '2026-01-05 09:00:00'),
	(2, 'ajones',  'Alice', 'Jones',   '1995-07-22', 'alice.jones@example.com', '$2a$10$V.1.4uP1Ayl26yRItMWn2.QFMvsRCGPB7Lk0R0IjNojhebLFuUY0a', '2026-01-06 10:30:00'),
	(3, 'bwilson', 'Bob',   'Wilson',  '1988-11-02', 'bob.wilson@example.com',  '$2a$10$V.1.4uP1Ayl26yRItMWn2.QFMvsRCGPB7Lk0R0IjNojhebLFuUY0a', '2026-01-08 14:15:00'),
	(4, 'cmartin', 'Carla', 'Martin',  '1999-01-30', 'carla.martin@example.com','$2a$10$V.1.4uP1Ayl26yRItMWn2.QFMvsRCGPB7Lk0R0IjNojhebLFuUY0a', '2026-01-10 08:45:00'),
	(5, 'dlee',    'David', 'Lee',     '1990-09-09', 'david.lee@example.com',   '$2a$10$V.1.4uP1Ayl26yRItMWn2.QFMvsRCGPB7Lk0R0IjNojhebLFuUY0a', '2026-01-12 18:20:00');`,

	// sports
	`INSERT INTO sports (id, name, created_at) VALUES
	(1, 'Tennis',     '2026-01-01 00:00:00'),
	(2, 'Basketball', '2026-01-01 00:00:00'),
	(3, 'Running',    '2026-01-01 00:00:00'),
	(4, 'Football',   '2026-01-01 00:00:00');`,

	`insert into day_of_the_week (id, day) values
	(1, 'Mon'),
	(2, 'Tue'),
	(3, 'Wed'),
	(4, 'Thu'),
	(5, 'Fri'),
	(6, 'Sat'),
	(7, 'Sun');
	`,

	// time_slot
	`INSERT INTO time_slot (id, start_time, end_time) VALUES
	(1, '06:00', '12:00'),
	(2, '12:00', '14:00'),
	(3, '14:00', '17:00'),
	(4, '17:00', '20:00'),
	(5, '20:00', '23:00');`,

	// user_sports
	`INSERT INTO user_sports (id, sport_id, user_id) VALUES
	(1, 1, 1),
	(2, 3, 1),
	(3, 1, 2),
	(4, 2, 2),
	(5, 2, 3),
	(6, 4, 3),
	(7, 3, 4),
	(8, 1, 4),
	(9, 4, 5),
	(10, 2, 5);`,

	// friendship (created_at / removed_at as unix timestamps)
	`INSERT INTO friendship (id, requester_id, receiver_id, status, created_at, removed_at) VALUES
	(1, 1, 2, 'accepted', 1767744000, NULL),
	(2, 1, 3, 'accepted', 1767830400, NULL),
	(3, 2, 4, 'pending',  1767916800, NULL),
	(4, 3, 5, 'accepted', 1768003200, 1769212800),
	(5, 4, 1, 'declined', 1768089600, NULL),
	(6, 5, 2, 'accepted', 1768176000, NULL);`,

	// availability
	`INSERT INTO availability (id, day_id, user_id, time_slot_id) VALUES
	(1, 1,    1, 3),
	(2, 3, 1, 3),
	(3, 6,  1, 1),
	(4, 1,    2, 3),
	(5, 2,   2, 4),
	(6, 6,  2, 1),
	(7, 3, 3, 2),
	(8, 6,  3, 1),
	(9, 5,    4, 4),
	(10, 7,   5, 2);`,

	// sessions (date as unix timestamp, duration in minutes)
	`INSERT INTO sessions (id, sport_id, date, location, duration) VALUES
	(1, 1, 1770000000, 'Central Tennis Courts', 90),
	(2, 2, 1770086400, 'Downtown Gym',          60),
	(3, 3, 1770172800, 'Riverside Park',        45),
	(4, 4, 1770259200, 'City Stadium',          120);`,

	// session_participants
	`INSERT INTO session_participants (id, session_id, participant_id) VALUES
	(1, 1, 1),
	(2, 1, 2),
	(3, 2, 2),
	(4, 2, 3),
	(5, 2, 5),
	(6, 3, 1),
	(7, 3, 4),
	(8, 4, 3),
	(9, 4, 3);`,
}

// db is the GORM database handle used throughout the backend.
//
// Note: github.com/glebarez/sqlite registers the "sqlite" database/sql
// driver. Do not import modernc.org/sqlite (even as a blank import) here or
// in any other file: registering the same driver twice panics at init.
var db *gorm.DB

func initDatabase() {
	var err error

	// NOTE(hieu): change this variable to true to initialize the db cleanly during schema change, fresh install, etc. there is probably better way to do this than directly changing the source code. but for our dev env, it's probably fine. for production stuff, we might need a more elaborate migration scheme specifically for this purpose

	// NOTE(hieu): the database should only be *initialized* once. if you already have a db, set `clean_init` to false
	clean_init := false 
	db_name := "/data/main.db"

	if clean_init {
		log.Println("Begin initializing database")
		for _, suffix := range []string{"", "-wal", "-shm"} {
			os.Remove(db_name + suffix)
		}
	}

	// Create the *sql.DB first so the pool settings (and, for :memory: tests,
	// the single connection) apply before GORM probes the SQLite version.
	sqlDB, err := sql.Open("sqlite", db_name)
	if err != nil {
		log.Fatal("Failed to open database:", err)
	}
	sqlDB.SetMaxOpenConns(1)
	sqlDB.SetMaxIdleConns(1)

	db, err = gorm.Open(sqlite.Dialector{Conn: sqlDB}, &gorm.Config{
		Logger: logger.New(
			log.New(os.Stdout, "", log.LstdFlags),
			logger.Config{
				SlowThreshold:             200 * time.Millisecond,
				LogLevel:                  logger.Warn,
				IgnoreRecordNotFoundError: true,
			},
		),
		SkipDefaultTransaction: true,
	})
	if err != nil {
		log.Fatal("Failed to open database:", err)
	}

	if clean_init {
		err = db.Transaction(func(tx *gorm.DB) error {
			for _, q := range create_queries {
				if err := tx.Exec(q).Error; err != nil {
					log.Printf("statement: %s", q)
					return err
				}
			}
			for _, q := range insert_queries {
				if err := tx.Exec(q).Error; err != nil {
					log.Printf("statement: %s", q)
					return err
				}
			}
			for _, q := range views {
				if err := tx.Exec(q).Error; err != nil {
					log.Printf("statement: %s", q)
					return err
				}
			}
			return nil
		})
		if err != nil {
			log.Fatal("Failed to initialize database:", err)
		}
	}

	log.Println("Database initialized")
}
