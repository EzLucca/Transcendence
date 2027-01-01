package main

// Persistence models for GORM.
//
// The API-facing User DTO stays in users.go: handlers must not bind a
// persistence struct to request JSON. UserRecord is separate on purpose:
// TableName override, no json/binding tags, no created_at.

type UserRecord struct {
	ID                  int    `gorm:"column:id;primaryKey"`
	Username            string `gorm:"column:username"`
	FirstName           string `gorm:"column:first_name"`
	LastName            string `gorm:"column:last_name"`
	DOB                 string `gorm:"column:dob"`
	Email               string `gorm:"column:email"`
	PasswordHash        string `gorm:"column:password_hash"`
	AreaID              *int   `gorm:"column:area_id"`
	OnboardingCompleted bool   `gorm:"column:onboarding_completed"`
}

func (UserRecord) TableName() string { return "users" }

type Sport struct {
	ID   int    `gorm:"column:id;primaryKey" json:"id"`
	Name string `gorm:"column:name" json:"name"`
}

type City struct {
	ID   int    `gorm:"column:id;primaryKey" json:"id"`
	Name string `gorm:"column:name" json:"name"`
}

type Area struct {
	ID     int    `gorm:"column:id;primaryKey" json:"id"`
	CityID int    `gorm:"column:city_id" json:"city_id"`
	Name   string `gorm:"column:name" json:"name"`
}

type UserSport struct {
	ID      int    `gorm:"column:id;primaryKey"`
	SportID int    `gorm:"column:sport_id"`
	UserID  int    `gorm:"column:user_id"`
	Level   string `gorm:"column:level"`
}

type UserSportGoal struct {
	UserSportID int    `gorm:"column:user_sport_id;primaryKey;autoIncrement:false"`
	Goal        string `gorm:"column:goal;primaryKey"`
}

type Friendship struct {
	ID          int    `gorm:"column:id;primaryKey"`
	RequesterID int    `gorm:"column:requester_id"`
	ReceiverID  int    `gorm:"column:receiver_id"`
	Status      string `gorm:"column:status"`
	CreatedAt   int64  `gorm:"column:created_at;autoCreateTime:false"`
	RemovedAt   *int64 `gorm:"column:removed_at"`
}

func (Friendship) TableName() string { return "friendship" }

type Availability struct {
	ID         int `gorm:"column:id;primaryKey"`
	DayID      int `gorm:"column:day_id"`
	UserID     int `gorm:"column:user_id"`
	TimeSlotID int `gorm:"column:time_slot_id"`
}

func (Availability) TableName() string { return "availability" }

type DayOfTheWeek struct {
	ID  int    `gorm:"column:id;primaryKey" json:"id"`
	Day string `gorm:"column:day" json:"name"`
}

func (DayOfTheWeek) TableName() string { return "day_of_the_week" }

type TimeSlot struct {
	ID        int    `gorm:"column:id;primaryKey" json:"id"`
	StartTime string `gorm:"column:start_time" json:"start_time"`
	EndTime   string `gorm:"column:end_time" json:"end_time"`
}

func (TimeSlot) TableName() string { return "time_slot" }

type Session struct {
	ID              int    `gorm:"column:id;primaryKey"`
	SportID         int    `gorm:"column:sport_id"`
	Title           string `gorm:"column:title"`
	Description     string `gorm:"column:description"`
	MaxParticipants int    `gorm:"column:max_participants"`
	Date            int64  `gorm:"column:date"`
	Location        string `gorm:"column:location"`
	Duration        int    `gorm:"column:duration"`
}

type SessionParticipant struct {
	ID            int `gorm:"column:id;primaryKey"`
	SessionID     int `gorm:"column:session_id"`
	ParticipantID int `gorm:"column:participant_id"`
}

type AuthSession struct {
	TokenHash string `gorm:"column:token_hash;primaryKey"`
	UserID    int    `gorm:"column:user_id"`
	ExpiresAt int64  `gorm:"column:expires_at"`
}

// View models. GORM maps by DB column name, so explicit column tags are
// required. These are returned directly by the handlers, so they keep the
// exact JSON field names the frontend expects.
type UserAvailabilityView struct {
	UserID    int    `gorm:"column:user_id" json:"user_id"`
	Username  string `gorm:"column:username" json:"user_name"`
	Day       string `gorm:"column:day" json:"day"`
	SlotID    int    `gorm:"column:slot_id" json:"slot_id"`
	StartTime string `gorm:"column:start_time" json:"start_time"`
	EndTime   string `gorm:"column:end_time" json:"end_time"`
}

func (UserAvailabilityView) TableName() string { return "user_availability_view" }

type UserSportView struct {
	UserID    int    `gorm:"column:user_id" json:"user_id"`
	Username  string `gorm:"column:user_name" json:"user_name"`
	SportName string `gorm:"column:sport_name" json:"sport_name"`
}

func (UserSportView) TableName() string { return "user_sport_view" }

type DirectMessage struct {
	ID         int    `json:"id"`
	SenderID   int    `json:"sender_id"`
	ReceiverID int    `json:"receiver_id"`
	Body       string `json:"body"`
	CreatedAt  int64  `json:"created_at"`
}

func (DirectMessage) TableName() string { return "direct_messages" }
