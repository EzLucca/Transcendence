package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

func main() {
	log.SetFlags(log.LstdFlags | log.Lshortfile)
	initDatabase()

	sqlDB, err := db.DB()
	if err != nil {
		log.Fatal("Failed to get database handle:", err)
	}
	defer sqlDB.Close()

	router := gin.Default()

	router.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "OK",
		})
	})

	router.GET("/api/sports", getSports)
	router.GET("/api/locations", getLocations)
	router.GET("/api/availability-options", getAvailabilityOptions)
	router.GET("/api/users", getUsers)
	router.POST("/api/users", handleRegistration)
	router.POST("/api/auth/login", handleLogin)
	router.POST("/api/auth/logout", handleLogout)
	router.GET("/api/auth/me", requireAuth, handleCurrentUser)
	router.GET("/api/friends", requireAuth, getFriends)
	router.GET("/api/messages/:id", requireAuth, getMessages)
	router.POST("/api/onboarding", requireAuth, handleSaveOnboarding)
	router.GET("/api/users/:id", getUser)
	router.GET("/api/user_sport/:id", getUserSport)
	router.GET("/api/user_availability/:id", getUserAvailability)
	router.GET("/api/sessions", getSessions)
	router.POST("/api/sessions/:id/join", requireAuth, handleJoinSession)
	router.DELETE("/api/sessions/:id/join", requireAuth, handleLeaveSession)
	router.DELETE("/api/users/:id", deleteUser)

	go hub.run()
	router.GET("/ws", requireAuth, func(ctx *gin.Context) { handleChat(hub, ctx) })

	fmt.Println("Server running on :8080")
	log.Println(router.Run(":8080"))
}
