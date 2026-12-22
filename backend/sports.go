package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func getSports(ctx *gin.Context) {
	// Read sports using the shared model and its JSON tags.
	sports := []Sport{}
	err := db.Order("name").Find(&sports).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get sports"})
		return
	}

	ctx.JSON(http.StatusOK, sports)
}
