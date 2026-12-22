package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func getAvailabilityOptions(ctx *gin.Context) {
	// Read days using the existing database model and its JSON tags.
	days := []DayOfTheWeek{}
	err := db.Order("id").Find(&days).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get days"})
		return
	}

	// Read time slots in chronological order.
	timeSlots := []TimeSlot{}
	err = db.Order("start_time").Find(&timeSlots).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get time slots"})
		return
	}

	// Return both lists with the field names expected by the frontend.
	ctx.JSON(http.StatusOK, gin.H{"days": days, "time_slots": timeSlots})
}
