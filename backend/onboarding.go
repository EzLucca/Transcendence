package main

import (
	"errors"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type OnboardingSport struct {
	SportID int      `json:"sport_id" binding:"required,gt=0"`
	Level   string   `json:"level" binding:"required,oneof=beginner intermediate advanced"`
	Goals   []string `json:"goals" binding:"required,min=1,max=2,dive,oneof=learn practice teach"`
}

type OnboardingAvailability struct {
	DayID      int `json:"day_id" binding:"required,gt=0"`
	TimeSlotID int `json:"time_slot_id" binding:"required,gt=0"`
}

// Binding tags require positive IDs and non-empty selections. dive validates each array entry.
type OnboardingRequest struct {
	CityID       int                      `json:"city_id" binding:"required,gt=0"`
	AreaID       int                      `json:"area_id" binding:"required,gt=0"`
	Sports       []OnboardingSport        `json:"sports" binding:"required,min=1,dive"`
	Availability []OnboardingAvailability `json:"availability" binding:"required,min=1,dive"`
}

// These errors distinguish invalid selections from database failures.
var (
	errOnboardingUserNotFound        = errors.New("Please log in")
	errInvalidOnboardingLocation     = errors.New("Choose an area belonging to the selected city")
	errInvalidOnboardingSport        = errors.New("Choose an available sport")
	errInvalidOnboardingAvailability = errors.New("Choose an available day and time slot")
)

// Check goal combinations and reject duplicate selections before accessing the database.
func validateOnboardingSelections(request OnboardingRequest) error {
	selectedSports := make(map[int]bool)
	for _, sport := range request.Sports {
		if selectedSports[sport.SportID] {
			return errors.New("Choose each sport only once")
		}
		selectedSports[sport.SportID] = true

		if sport.Level == "beginner" {
			if len(sport.Goals) != 1 || sport.Goals[0] != "learn" {
				return errors.New("Beginners must choose Learn only")
			}
		}

		selectedGoals := make(map[string]bool)
		for _, goal := range sport.Goals {
			if sport.Level != "beginner" && goal == "learn" {
				return errors.New("Intermediate and advanced levels require Practice, Teach, or both")
			}
			if selectedGoals[goal] {
				return errors.New("Choose each goal only once per sport")
			}
			selectedGoals[goal] = true
		}
	}

	// Each key contains both IDs, so the same time on different days is allowed.
	selectedSlots := make(map[OnboardingAvailability]bool)
	for _, slot := range request.Availability {
		if selectedSlots[slot] {
			return errors.New("Choose each availability slot only once")
		}
		selectedSlots[slot] = true
	}

	return nil
}

// Handle the request, call validation and saving, and return the HTTP response.
func handleSaveOnboarding(ctx *gin.Context) {
	// Read the form data. The user ID comes from the login session, never the request.
	var request OnboardingRequest
	if err := ctx.ShouldBindJSON(&request); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Provide a location, sports with valid levels and goals, and at least one availability slot"})
		return
	}
	if err := validateOnboardingSelections(request); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	userID := ctx.GetInt("user_id")

	if err := saveOnboarding(userID, request); err != nil {
		switch err {
		case errOnboardingUserNotFound:
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		case errInvalidOnboardingLocation, errInvalidOnboardingSport, errInvalidOnboardingAvailability:
			ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		default:
			log.Printf("Failed to save onboarding: %v", err)
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Could not save onboarding. Please try again."})
		}
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"onboarding_completed": true})
}

// Check database IDs and save the complete form together.
func saveOnboarding(userID int, request OnboardingRequest) error {
	// Returning an error rolls back all changes; returning nil commits them.
	return db.Transaction(func(tx *gorm.DB) error {
		// Confirm the session's user still exists.
		var count int64
		err := tx.Model(&UserRecord{}).Where("id = ?", userID).Count(&count).Error
		if err != nil {
			return err
		}
		if count == 0 {
			return errOnboardingUserNotFound
		}

		// Check that the selected area belongs to an existing city.
		err = tx.Model(&Area{}).
			Joins("JOIN cities ON cities.id = areas.city_id").
			Where("areas.id = ? AND cities.id = ?", request.AreaID, request.CityID).
			Count(&count).Error
		if err != nil {
			return err
		}
		if count == 0 {
			return errInvalidOnboardingLocation
		}

		// Validate IDs against the database, since requests can bypass the frontend.
		for _, sport := range request.Sports {
			err := tx.Model(&Sport{}).Where("id = ?", sport.SportID).Count(&count).Error
			if err != nil {
				return err
			}
			if count == 0 {
				return errInvalidOnboardingSport
			}
		}
		for _, slot := range request.Availability {
			err := tx.Model(&DayOfTheWeek{}).Where("id = ?", slot.DayID).Count(&count).Error
			if err != nil {
				return err
			}
			if count == 0 {
				return errInvalidOnboardingAvailability
			}

			err = tx.Model(&TimeSlot{}).Where("id = ?", slot.TimeSlotID).Count(&count).Error
			if err != nil {
				return err
			}
			if count == 0 {
				return errInvalidOnboardingAvailability
			}
		}

		// Replace only this user's selections, so retries do not create duplicates.
		// Delete goals first, even when foreign key enforcement is disabled.
		userSportIDs := tx.Model(&UserSport{}).Select("id").Where("user_id = ?", userID)
		if err := tx.Where("user_sport_id IN (?)", userSportIDs).Delete(&UserSportGoal{}).Error; err != nil {
			return err
		}
		if err := tx.Where("user_id = ?", userID).Delete(&UserSport{}).Error; err != nil {
			return err
		}
		if err := tx.Where("user_id = ?", userID).Delete(&Availability{}).Error; err != nil {
			return err
		}

		// GORM fills userSport.ID after creating the row. Use it to link the goals.
		for _, sport := range request.Sports {
			userSport := UserSport{
				UserID:  userID,
				SportID: sport.SportID,
				Level:   sport.Level,
			}
			if err := tx.Create(&userSport).Error; err != nil {
				return err
			}
			for _, goal := range sport.Goals {
				userGoal := UserSportGoal{UserSportID: userSport.ID, Goal: goal}
				if err := tx.Create(&userGoal).Error; err != nil {
					return err
				}
			}
		}

		// Save weekly availability.
		for _, slot := range request.Availability {
			availability := Availability{
				UserID:     userID,
				DayID:      slot.DayID,
				TimeSlotID: slot.TimeSlotID,
			}
			if err := tx.Create(&availability).Error; err != nil {
				return err
			}
		}

		// Update only location and completion status, preserving other account fields.
		return tx.Model(&UserRecord{}).Where("id = ?", userID).
			Updates(map[string]any{
				"area_id":              request.AreaID,
				"onboarding_completed": true,
			}).Error
	})
}
