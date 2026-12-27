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
// Sport and Participants come from other tables; Joined is for the current user.
type SessionResponse struct {
	ID              int    `json:"id"`
	Sport           string `json:"sport"`
	Title           string `json:"title"`
	Description     string `json:"description"`
	Date            int64  `json:"date"`
	Location        string `json:"location"`
	Duration        int    `json:"duration"`
	MaxParticipants int    `json:"max_participants"`
	Participants    int    `json:"participants"`
	Joined          bool   `json:"joined"`
}

// sessionsQuery selects sessions with their sport name, participant count,
// and whether userID has joined (userID 0 = guest, never joined).
// LEFT JOIN keeps sessions that have no participants yet.
func sessionsQuery(tx *gorm.DB, userID int) *gorm.DB {
	return tx.Table("sessions").
		Select(`sessions.id, sports.name AS sport, sessions.title, sessions.description,
			sessions.date, sessions.location, sessions.duration, sessions.max_participants,
			COUNT(session_participants.id) AS participants,
			COALESCE(SUM(session_participants.participant_id = ?), 0) > 0 AS joined`, userID).
		Joins("JOIN sports ON sports.id = sessions.sport_id").
		Joins("LEFT JOIN session_participants ON session_participants.session_id = sessions.id").
		Group("sessions.id")
}

// currentUserID returns the logged-in user's ID from the login cookie,
// or false for guests. Unlike requireAuth, it never rejects the request.
func currentUserID(ctx *gin.Context) (int, bool) {
	token, err := ctx.Cookie("auth_token")
	if err != nil || token == "" {
		return 0, false
	}

	// Same lookup as requireAuth: hash the token, find an unexpired login.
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

	sessions := []SessionResponse{} // [] instead of null when empty
	err := sessionsQuery(db, userID).Order("sessions.date").Scan(&sessions).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get sessions"})
		return
	}

	ctx.JSON(http.StatusOK, sessions)
}

// handleJoinSession adds the logged-in user to a session.
// Runs behind requireAuth, so user_id is always set.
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
