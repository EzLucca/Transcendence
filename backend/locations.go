package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type CityOption struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type AreaOption struct {
	ID     int    `json:"id"`
	CityID int    `json:"city_id"`
	Name   string `json:"name"`
}

func getLocations(ctx *gin.Context) {
	// Read cities
	cityRows, err := db.Query("SELECT id, name FROM cities ORDER BY name")
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get cities"})
		return
	}

	cities := []CityOption{}
	for cityRows.Next() {
		var city CityOption
		if err := cityRows.Scan(&city.ID, &city.Name); err != nil {
			cityRows.Close()
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read cities"})
			return
		}
		cities = append(cities, city)
	}
	err = cityRows.Err()
	cityRows.Close()
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read cities"})
		return
	}

	// Read areas and their city IDs
	areaRows, err := db.Query("SELECT id, city_id, name FROM areas ORDER BY name")
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get areas"})
		return
	}
	defer areaRows.Close()

	areas := []AreaOption{}
	for areaRows.Next() {
		var area AreaOption
		if err := areaRows.Scan(&area.ID, &area.CityID, &area.Name); err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read areas"})
			return
		}
		areas = append(areas, area)
	}
	if err := areaRows.Err(); err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read areas"})
		return
	}

	// Return both lists for the dropdowns
	ctx.JSON(http.StatusOK, gin.H{"cities": cities, "areas": areas})
}
