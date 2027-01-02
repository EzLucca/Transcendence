package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

// Seed data (database.go):
//   session 1 Tennis     max 4,  participants 1, 2
//   session 2 Basketball max 3,  participants 2, 3, 5  (full)
//   session 3 Running    max 10, participants 1, 4
//   session 4 Football   max 12, participants 3, 5
//   session 5 Tennis     max 2,  participants 3           (1 spot left)
//   session 6 Running    max 15, participants none
//   session 7 Basketball max 6,  participants 1, 4
//   session 8 Football   max 10, participants 1, 2, 4, 5

// --- Helpers ---

// sessionJSON mirrors the JSON the sessions endpoints return.
type sessionJSON struct {
	ID              int    `json:"id"`
	Sport           string `json:"sport"`
	Title           string `json:"title"`
	MaxParticipants int    `json:"max_participants"`
	Participants    int    `json:"participants"`
	Joined          bool   `json:"joined"`
}

// setupSessionsTest loads the full schema and seed data and returns a router
// with only the sessions routes.
func setupSessionsTest(t *testing.T) *gin.Engine {
	t.Helper()
	setupTestDB(t)
	setupFullSchema(t)

	router := gin.New()
	router.GET("/api/sessions", getSessions)
	router.POST("/api/sessions/:id/join", requireAuth, handleJoinSession)
	router.DELETE("/api/sessions/:id/join", requireAuth, handleLeaveSession)
	return router
}

// loginAs saves a valid login for userID and returns the cookie a browser
// would send. The login endpoint itself is tested in auth_test.go.
func loginAs(t *testing.T, userID int) *http.Cookie {
	t.Helper()
	token := "test-token-" + strconv.Itoa(userID) // one token per user
	hash := sha256.Sum256([]byte(token))

	if err := db.Create(&AuthSession{
		TokenHash: hex.EncodeToString(hash[:]),
		UserID:    userID,
		ExpiresAt: time.Now().Add(time.Hour).Unix(),
	}).Error; err != nil {
		t.Fatal(err)
	}
	return &http.Cookie{Name: "auth_token", Value: token}
}

// send makes a request with an optional cookie and returns the response.
func send(router *gin.Engine, method, path string, cookie *http.Cookie) *httptest.ResponseRecorder {
	request := httptest.NewRequest(method, path, nil)
	if cookie != nil {
		request.AddCookie(cookie)
	}
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)
	return response
}

// listSessions calls GET /api/sessions and returns the sessions by id.
func listSessions(t *testing.T, router *gin.Engine, cookie *http.Cookie) map[int]sessionJSON {
	t.Helper()
	response := send(router, http.MethodGet, "/api/sessions", cookie)
	if response.Code != http.StatusOK {
		t.Fatalf("GET /api/sessions: expected 200, got %d: %s", response.Code, response.Body.String())
	}

	var list []sessionJSON
	if err := json.Unmarshal(response.Body.Bytes(), &list); err != nil {
		t.Fatalf("invalid JSON: %v\n%s", err, response.Body.String())
	}
	byID := map[int]sessionJSON{}
	for _, session := range list {
		byID[session.ID] = session
	}
	return byID
}

// --- Tests ---

// GET returns every session with its sport name and participant count,
// including a session nobody has joined yet.
func TestGetSessions(t *testing.T) {
	router := setupSessionsTest(t)

	// A session with no participants must still appear, with 0.
	if err := db.Exec(
		"INSERT INTO sessions (id, sport_id, title, description, max_participants, date, location, duration) VALUES (99, 1, 'Empty', '', 5, 1800000000, 'Nowhere', 60)",
	).Error; err != nil {
		t.Fatal(err)
	}

	sessions := listSessions(t, router, nil)

	want := map[int]sessionJSON{
		1:  {Sport: "Tennis", MaxParticipants: 4, Participants: 2},
		2:  {Sport: "Basketball", MaxParticipants: 3, Participants: 3},
		3:  {Sport: "Running", MaxParticipants: 10, Participants: 2},
		4:  {Sport: "Football", MaxParticipants: 12, Participants: 2},
		5:  {Sport: "Tennis", MaxParticipants: 2, Participants: 1},
		6:  {Sport: "Running", MaxParticipants: 15, Participants: 0},
		7:  {Sport: "Basketball", MaxParticipants: 6, Participants: 2},
		8:  {Sport: "Football", MaxParticipants: 10, Participants: 4},
		99: {Sport: "Tennis", MaxParticipants: 5, Participants: 0},
	}
	if len(sessions) != len(want) {
		t.Fatalf("expected %d sessions, got %d", len(want), len(sessions))
	}
	for id, w := range want {
		got := sessions[id]
		if got.Sport != w.Sport || got.MaxParticipants != w.MaxParticipants || got.Participants != w.Participants {
			t.Errorf("session %d: expected %+v, got %+v", id, w, got)
		}
		if got.Title == "" {
			t.Errorf("session %d: expected a title", id)
		}
	}
}

// joined is true only for the logged-in user's sessions.
func TestGetSessionsJoined(t *testing.T) {
	tests := []struct {
		name       string
		cookie     func(t *testing.T) *http.Cookie
		wantJoined map[int]bool
	}{
		{"logged in as user 1", func(t *testing.T) *http.Cookie { return loginAs(t, 1) },
			map[int]bool{1: true, 2: false, 3: true, 4: false}},
		{"guest", func(t *testing.T) *http.Cookie { return nil },
			map[int]bool{1: false, 2: false, 3: false, 4: false}},
		{"invalid cookie", func(t *testing.T) *http.Cookie { return &http.Cookie{Name: "auth_token", Value: "bad"} },
			map[int]bool{1: false, 2: false, 3: false, 4: false}},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			router := setupSessionsTest(t)
			sessions := listSessions(t, router, test.cookie(t))

			for id, want := range test.wantJoined {
				if sessions[id].Joined != want {
					t.Errorf("session %d: expected joined %v, got %v", id, want, sessions[id].Joined)
				}
			}
		})
	}
}

// A logged-in user can join, and is still joined on the next GET (a page refresh).
func TestJoinSession(t *testing.T) {
	router := setupSessionsTest(t)
	cookie := loginAs(t, 1)

	response := send(router, http.MethodPost, "/api/sessions/4/join", cookie)
	if response.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", response.Code, response.Body.String())
	}

	var joined sessionJSON
	if err := json.Unmarshal(response.Body.Bytes(), &joined); err != nil {
		t.Fatal(err)
	}
	if joined.ID != 4 || joined.Participants != 3 || !joined.Joined {
		t.Errorf("join response: expected session 4, 3 participants, joined; got %+v", joined)
	}

	// "Refresh": a new GET still shows the join.
	after := listSessions(t, router, cookie)[4]
	if after.Participants != 3 || !after.Joined {
		t.Errorf("after refresh: expected 3 participants, joined; got %+v", after)
	}
}

// Taking the last free spot works; the next join is rejected as full.
// Session 1 starts at 2/4 (users 1 and 2).
func TestJoinSessionLastSpot(t *testing.T) {
	router := setupSessionsTest(t)

	steps := []struct {
		userID   int
		wantCode int
	}{
		{3, http.StatusOK},       // 3/4
		{4, http.StatusOK},       // 4/4: the last spot
		{5, http.StatusConflict}, // full
	}

	for _, step := range steps {
		response := send(router, http.MethodPost, "/api/sessions/1/join", loginAs(t, step.userID))
		if response.Code != step.wantCode {
			t.Fatalf("user %d: expected %d, got %d: %s", step.userID, step.wantCode, response.Code, response.Body.String())
		}
	}
}

// Invalid joins are rejected with the right status and message, and change nothing.
func TestJoinSessionRejects(t *testing.T) {
	tests := []struct {
		name      string
		sessionID string
		loggedIn  bool
		wantCode  int
		wantError string
	}{
		{"not logged in", "4", false, http.StatusUnauthorized, "Please log in"},
		{"id is not a number", "abc", true, http.StatusBadRequest, "Invalid session id"},
		{"session does not exist", "999", true, http.StatusNotFound, "Session not found"},
		{"already joined", "1", true, http.StatusConflict, "You already joined this session"},
		{"session is full", "2", true, http.StatusConflict, "This session is full"},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			router := setupSessionsTest(t)

			var cookie *http.Cookie
			if test.loggedIn {
				cookie = loginAs(t, 1)
			}

			var rowsBefore int64
			db.Model(&SessionParticipant{}).Count(&rowsBefore)

			response := send(router, http.MethodPost, "/api/sessions/"+test.sessionID+"/join", cookie)

			if response.Code != test.wantCode {
				t.Fatalf("expected %d, got %d: %s", test.wantCode, response.Code, response.Body.String())
			}
			var body struct {
				Error string `json:"error"`
			}
			if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
				t.Fatal(err)
			}
			if body.Error != test.wantError {
				t.Errorf("expected error %q, got %q", test.wantError, body.Error)
			}

			var rowsAfter int64
			db.Model(&SessionParticipant{}).Count(&rowsAfter)
			if rowsAfter != rowsBefore {
				t.Errorf("a rejected join changed session_participants: %d rows before, %d after", rowsBefore, rowsAfter)
			}
		})
	}
}

// A joined user can leave, and the spot is free again.
func TestLeaveSession(t *testing.T) {
	router := setupSessionsTest(t)
	cookie := loginAs(t, 1)

	response := send(router, http.MethodDelete, "/api/sessions/1/join", cookie)
	if response.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", response.Code, response.Body.String())
	}

	after := listSessions(t, router, cookie)[1]
	if after.Participants != 1 || after.Joined {
		t.Errorf("expected 1 participant, not joined; got %+v", after)
	}
}
