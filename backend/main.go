package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

type Client struct {
	hub *Hub
	conn *websocket.Conn
	inbox chan []byte
}

type Hub struct {
	clients map[*Client]bool
	broadcast chan []byte
	register chan *Client
	unregister chan *Client
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
	ReadBufferSize: 1024,
	WriteBufferSize: 1024,
}

// NOTE(hieu): wait for content in client inbox and write to the websocket
func (client *Client) writePump() {
	for {
		select {
		case message, ok := <-client.inbox:
			if !ok {
				return
			}
			writer, err := client.conn.NextWriter(websocket.TextMessage)
			log.Println("writePump websocket message: ", message)
			if err != nil {
				return
			}
			writer.Write(message)
		}
	}
}

// NOTE(hieu): read what the client is sending to the websocket and broadcast it to the hub
func (client *Client) readPump() {
	for {
		_, message, err := client.conn.ReadMessage()
		if err != nil {
			break
		}
		log.Println("readPump websocket message: ", message)
		client.hub.broadcast <- message
	}
}

func serveWebsocket(hub *Hub, ctx *gin.Context) {
	conn, err := upgrader.Upgrade(ctx.Writer, ctx.Request, nil)
	if err != nil {
		log.Println("failed to upgrade")
		return
	}
	client := &Client{hub: hub, conn: conn, inbox: make(chan []byte, 256)}
	client.hub.register <-client

	go client.writePump()
	go client.readPump()
}

func (hub *Hub) run() {
	for {
		select {
		case client := <-hub.register:
			hub.clients[client] = true
		case client := <-hub.unregister:
			if _, ok := hub.clients[client]; ok {
				delete(hub.clients, client)
				close(client.inbox)
			}
		case message := <-hub.broadcast:
			for client := range hub.clients {
				select {
				case client.inbox <-message:
				default:
					close(client.inbox)
					delete(hub.clients, client)
				}
			}
		}
	}
}

func main() {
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
	router.POST("/api/onboarding", requireAuth, handleSaveOnboarding)
	router.GET("/api/users/:id", getUser)
	router.GET("/api/user_sport/:id", getUserSport)
	router.GET("/api/user_availability/:id", getUserAvailability)
	router.DELETE("/api/users/:id", deleteUser)

	hub := &Hub{
		clients: make(map[*Client]bool),
		broadcast: make(chan []byte),
		register: make(chan *Client),
		unregister: make(chan *Client),
	}

	go hub.run()
	// test using: websocat ws://localhost:8080/ws
	router.GET("/ws", func(ctx *gin.Context) {serveWebsocket(hub, ctx)})

	fmt.Println("Server running on :8080")
	log.Println(router.Run(":8080"))
}
