package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

// setupFullSchema creates every table, seed row, and view in the test DB.
func setupFullSchema(t *testing.T) {
	t.Helper()

	for _, queries := range [][]string{create_queries, insert_queries, views} {
		for _, q := range queries {
			if err := db.Exec(q).Error; err != nil {
				t.Fatalf("statement: %v\n%s", err, q)
			}
		}
	}
}

func TestGetUserSport(t *testing.T) {
	setupTestDB(t)
	setupFullSchema(t)

	router := gin.New()
	router.GET("/api/user_sport/:id", getUserSport)

	request := httptest.NewRequest(http.MethodGet, "/api/user_sport/1", nil)
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	if response.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", response.Code, response.Body.String())
	}

	var sports []struct {
		UserID    int    `json:"user_id"`
		UserName  string `json:"user_name"`
		SportName string `json:"sport_name"`
	}
	if err := json.Unmarshal(response.Body.Bytes(), &sports); err != nil {
		t.Fatal(err)
	}
	if len(sports) == 0 {
		t.Fatal("expected at least one sport")
	}
	if sports[0].UserName != "jsmith" {
		t.Errorf("expected user_name %q, got %q (check the gorm column tag)", "jsmith", sports[0].UserName)
	}

	want := map[string]bool{"Tennis": false, "Running": false}
	for _, sport := range sports {
		if sport.UserID != 1 {
			t.Errorf("expected user_id 1, got %d", sport.UserID)
		}
		if _, ok := want[sport.SportName]; ok {
			want[sport.SportName] = true
		}
	}
	for name, seen := range want {
		if !seen {
			t.Errorf("expected sport %q in the response", name)
		}
	}
}

func TestGetUserAvailability(t *testing.T) {
	setupTestDB(t)
	setupFullSchema(t)

	router := gin.New()
	router.GET("/api/user_availability/:id", getUserAvailability)

	request := httptest.NewRequest(http.MethodGet, "/api/user_availability/1", nil)
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	if response.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", response.Code, response.Body.String())
	}

	var availability []struct {
		UserID    int    `json:"user_id"`
		UserName  string `json:"user_name"`
		Day       string `json:"day"`
		SlotID    int    `json:"slot_id"`
		StartTime string `json:"start_time"`
		EndTime   string `json:"end_time"`
	}
	if err := json.Unmarshal(response.Body.Bytes(), &availability); err != nil {
		t.Fatal(err)
	}
	if len(availability) == 0 {
		t.Fatal("expected at least one availability slot")
	}

	found := false
	for _, slot := range availability {
		if slot.UserID != 1 {
			t.Errorf("expected user_id 1, got %d", slot.UserID)
		}
		if slot.UserName != "jsmith" {
			t.Errorf("expected user_name %q, got %q (check the gorm column tag)", "jsmith", slot.UserName)
		}
		if slot.Day == "" || slot.SlotID == 0 || slot.StartTime == "" || slot.EndTime == "" {
			t.Errorf("expected a fully populated slot, got %+v", slot)
		}
		if slot.Day == "Mon" && slot.SlotID == 3 && slot.StartTime == "14:00" && slot.EndTime == "17:00" {
			found = true
		}
	}
	if !found {
		t.Error("expected the seeded Mon 14:00-17:00 slot (id 3) in the response")
	}
}
