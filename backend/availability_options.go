package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type DayOption struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type TimeSlotOption struct {
	ID        int    `json:"id"`
	StartTime string `json:"start_time"`
	EndTime   string `json:"end_time"`
}

func getAvailabilityOptions(ctx *gin.Context) {
	dayRows, err := db.Query("SELECT id, day FROM day_of_the_week ORDER BY id")
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get days"})
		return
	}

	days := []DayOption{}
	for dayRows.Next() {
		var day DayOption
		if err := dayRows.Scan(&day.ID, &day.Name); err != nil {
			dayRows.Close()
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read days"})
			return
		}
		days = append(days, day)
	}
	err = dayRows.Err()
	dayRows.Close()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read days"})
		return
	}

	slotRows, err := db.Query("SELECT id, start_time, end_time FROM time_slot ORDER BY start_time")
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get time slots"})
		return
	}
	defer slotRows.Close()

	timeSlots := []TimeSlotOption{}
	for slotRows.Next() {
		var slot TimeSlotOption
		if err := slotRows.Scan(&slot.ID, &slot.StartTime, &slot.EndTime); err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read time slots"})
			return
		}
		timeSlots = append(timeSlots, slot)
	}
	if err := slotRows.Err(); err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read time slots"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"days": days, "time_slots": timeSlots})
}
