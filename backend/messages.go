package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

type Friend struct {
	ID       int    `json:"id"`
	Username string `json:"username"`
}

type Client struct {
	hub   *Hub
	conn  *websocket.Conn
	inbox chan []byte
	id    int
}

type delivery struct {
	ids  []int
	data []byte
}

type presence struct {
	Type   string `json:"type"`
	UserID int    `json:"user_id"`
	Online bool   `json:"online"`
}

type Hub struct {
	clients    map[int]*Client
	register   chan *Client
	unregister chan *Client
	deliver    chan delivery
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
}

var hub = &Hub{
	clients:    make(map[int]*Client),
	register:   make(chan *Client),
	unregister: make(chan *Client),
	deliver:    make(chan delivery),
}

func areFriends(a, b int) bool {
	var count int64
	db.Table("friendship").
		Where("status = 'accepted' AND removed_at IS NULL AND ((requester_id = ? AND receiver_id = ?) OR (requester_id = ? AND receiver_id = ?))", a, b, b, a).
		Count(&count)
	return count > 0
}

func getFriends(ctx *gin.Context) {
	userID := ctx.GetInt("user_id")
	friends := []Friend{}
	err := db.Raw(`SELECT u.id, u.username FROM friendship f
		JOIN users u ON u.id = CASE WHEN f.requester_id = ? THEN f.receiver_id ELSE f.requester_id END
		WHERE (f.requester_id = ? OR f.receiver_id = ?) AND f.status = 'accepted' AND f.removed_at IS NULL
		ORDER BY u.username`, userID, userID, userID).Scan(&friends).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get friends"})
		return
	}
	ctx.JSON(http.StatusOK, friends)
}

func getMessages(ctx *gin.Context) {
	userID := ctx.GetInt("user_id")
	friendID, err := strconv.Atoi(ctx.Param("id"))
	if err != nil || friendID <= 0 || !areFriends(userID, friendID) {
		ctx.JSON(http.StatusNotFound, gin.H{"error": "Friend not found"})
		return
	}

	messages := []DirectMessage{}
	err = db.Where("(sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)", userID, friendID, friendID, userID).
		Order("created_at, id").Find(&messages).Error
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get messages"})
		return
	}
	ctx.JSON(http.StatusOK, messages)
}

func (client *Client) writePump() {
	for message := range client.inbox {
		if err := client.conn.WriteMessage(websocket.TextMessage, message); err != nil {
			return
		}
	}
}

func (client *Client) readPump() {
	defer func() {
		client.hub.unregister <- client
		client.conn.Close()
	}()

	client.conn.SetReadLimit(16384)
	for {
		_, raw, err := client.conn.ReadMessage()
		if err != nil {
			return
		}

		var incoming struct {
			To   int    `json:"to"`
			Body string `json:"body"`
		}
		if json.Unmarshal(raw, &incoming) != nil {
			continue
		}
		body := strings.TrimSpace(incoming.Body)
		if incoming.To <= 0 || body == "" || len([]rune(body)) > 2000 || !areFriends(client.id, incoming.To) {
			continue
		}

		msg := DirectMessage{
			SenderID:   client.id,
			ReceiverID: incoming.To,
			Body:       body,
			CreatedAt:  time.Now().Unix(),
		}
		if db.Create(&msg).Error != nil {
			continue
		}
		payload, err := json.Marshal(msg)
		if err != nil {
			continue
		}
		client.hub.deliver <- delivery{ids: []int{msg.SenderID, msg.ReceiverID}, data: payload}
	}
}

func handleChat(hub *Hub, ctx *gin.Context) {
	conn, err := upgrader.Upgrade(ctx.Writer, ctx.Request, nil)
	if err != nil {
		log.Println("failed to upgrade")
		return
	}

	client := &Client{hub: hub, conn: conn, inbox: make(chan []byte, 256), id: ctx.GetInt("user_id")}
	client.hub.register <- client

	go client.writePump()
	go client.readPump()
}

func (hub *Hub) send(id int, data []byte) bool {
	client := hub.clients[id]
	if client == nil {
		return false
	}
	select {
	case client.inbox <- data:
		return true
	default:
		client.conn.Close()
		return false
	}
}

func (hub *Hub) broadcastPresence(userID int, online bool) {
	data, err := json.Marshal(presence{Type: "presence", UserID: userID, Online: online})
	if err != nil {
		return
	}
	for id := range hub.clients {
		if id != userID && areFriends(id, userID) {
			hub.send(id, data)
		}
	}
}

func (hub *Hub) run() {
	for {
		select {
		case client := <-hub.register:
			hadConnection := hub.clients[client.id] != nil
			if old := hub.clients[client.id]; old != nil {
				old.conn.Close()
				close(old.inbox)
			}
			hub.clients[client.id] = client
			for id := range hub.clients {
				if id != client.id && areFriends(client.id, id) {
					data, err := json.Marshal(presence{Type: "presence", UserID: id, Online: true})
					if err == nil {
						hub.send(client.id, data)
					}
				}
			}
			if !hadConnection {
				hub.broadcastPresence(client.id, true)
			}
		case client := <-hub.unregister:
			if hub.clients[client.id] == client {
				delete(hub.clients, client.id)
				close(client.inbox)
				hub.broadcastPresence(client.id, false)
			}
		case d := <-hub.deliver:
			for _, id := range d.ids {
				hub.send(id, d.data)
			}
		}
	}
}
