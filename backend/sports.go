package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type Sport struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

func getSports(ctx *gin.Context) {
	rows, err := db.Query("SELECT id, name FROM sports ORDER BY name")
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get sports"})
		return
	}
	defer rows.Close()

	sports := []Sport{}
	for rows.Next() {
		var sport Sport
		if err := rows.Scan(&sport.ID, &sport.Name); err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read sports"})
			return
		}
		sports = append(sports, sport)
	}
	if err := rows.Err(); err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read sports"})
		return
	}

	ctx.JSON(http.StatusOK, sports)
}
