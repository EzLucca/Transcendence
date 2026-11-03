package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

func main() {
	initDatabase()

	// Create a Gin router with default middleware.
	// gin.Default() includes logging and panic recovery.
	router := gin.Default()

	router.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "OK",
		})
	})

	router.GET("/api/users", getUsers)
	router.POST("/api/users", createUser)

	fmt.Println("Server running on :8080")

	log.Fatal(router.Run(":8080"))
	defer db.Close()
}
