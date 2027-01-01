package main

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// SessionResponse is the session shape sent to the frontend.
type SessionResponse struct {
	ID              int    `json:"id"`
	Sport           string `json:"sport"`
	SportID         int    `json:"sport_id"`
	Title           string `json:"title"`
	Description     string `json:"description"`
	Date            int64  `json:"date"`
	Location        string `json:"location"`
	Duration        int    `json:"duration"`
	MaxParticipants int    `json:"max_participants"`
	Participants    int    `json:"participants"`
	Joined          bool   `json:"joined"`
}

// LEFT JOIN keeps sessions that have no participants yet.
func sessionsQuery(tx *gorm.DB, userID int) *gorm.DB {
	return tx.Table("sessions").
		Select(`sessions.id, sports.name AS sport, sports.id AS sport_id, sessions.title, sessions.description,
			sessions.date, sessions.location, sessions.duration, sessions.max_participants,
			COUNT(session_participants.id) AS participants,
			COUNT(CASE WHEN session_participants.participant_id = ? THEN 1 END) > 0 AS joined`, userID).
		Joins("JOIN sports ON sports.id = sessions.sport_id").
		Joins("LEFT JOIN session_participants ON session_participants.session_id = sessions.id").
		Group("sessions.id")
}

func currentUserID(ctx *gin.Context) (int, bool) {
	token, err := ctx.Cookie("auth_token")
	if err != nil || token == "" {
		return 0, false
	}

	tokenHash := sha256.Sum256([]byte(token))
	var authSession AuthSession
	err = db.Where("token_hash = ? AND expires_at > ?", hex.EncodeToString(tokenHash[:]), time.Now().Unix()).
		Take(&authSession).Error
	if err != nil {
		return 0, false
	}
	return authSession.UserID, true
}

// getSessions lists all sessions, ordered by date. Works for guests too.
func getSessions(ctx *gin.Context) {
	userID, _ := currentUserID(ctx) // 0 for guests

	sessions := []SessionResponse{}
	err := sessionsQuery(db, userID).Order("sessions.date").Scan(&sessions).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get sessions"})
		return
	}

	ctx.JSON(http.StatusOK, sessions)
}

func handleJoinSession(ctx *gin.Context) {
	sessionID, err := strconv.Atoi(ctx.Param("id"))
	if err != nil || sessionID <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session id"})
		return
	}
	userID := ctx.GetInt("user_id")

	// 1. The session must exist.
	var session Session
	err = db.Take(&session, sessionID).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Session not found"})
		return
	}
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to join session"})
		return
	}

	// 2. The user must not have joined already.
	var alreadyJoined int64
	db.Model(&SessionParticipant{}).
		Where("session_id = ? AND participant_id = ?", sessionID, userID).
		Count(&alreadyJoined)
	if alreadyJoined > 0 {
		ctx.JSON(http.StatusConflict, gin.H{"error": "You already joined this session"})
		return
	}

	// 3. The session must have a free spot.
	var participants int64
	db.Model(&SessionParticipant{}).Where("session_id = ?", sessionID).Count(&participants)
	if participants >= int64(session.MaxParticipants) {
		ctx.JSON(http.StatusConflict, gin.H{"error": "This session is full"})
		return
	}

	// 4. Save the join.
	if err := db.Create(&SessionParticipant{SessionID: sessionID, ParticipantID: userID}).Error; err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to join session"})
		return
	}

	// Return the updated session so the frontend can show the new spots left.
	var updated SessionResponse
	sessionsQuery(db, userID).Where("sessions.id = ?", sessionID).Scan(&updated)
	ctx.JSON(http.StatusOK, updated)
}

// handleLeaveSession removes the logged-in user from a session.
func handleLeaveSession(ctx *gin.Context) {
	sessionID := ctx.Param("id")
	userID := ctx.GetInt("user_id")

	// 1. Delete the user's row for this session.
	err := db.Where("session_id = ? AND participant_id = ?", sessionID, userID).
		Delete(&SessionParticipant{}).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to leave session"})
		return
	}

	// 2. Send back the updated session.
	var updated SessionResponse
	sessionsQuery(db, userID).Where("sessions.id = ?", sessionID).Scan(&updated)
	ctx.JSON(http.StatusOK, updated)
}
