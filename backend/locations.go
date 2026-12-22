package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func getLocations(ctx *gin.Context) {
	// Read cities.
	cities := []City{}
	err := db.Order("name").Find(&cities).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get cities"})
		return
	}

	// Read areas and their city IDs.
	areas := []Area{}
	err = db.Order("name").Find(&areas).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get areas"})
		return
	}

	// Return both lists for the dropdowns.
	ctx.JSON(http.StatusOK, gin.H{"cities": cities, "areas": areas})
}
