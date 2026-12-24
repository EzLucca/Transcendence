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
	client_id int // NOTE(hieu): map to user_id
}

type Hub struct {
	clients map[int]*Client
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
			if err := client.conn.WriteMessage(websocket.TextMessage, message); err != nil {
				return
			}
		}
	}
}

// NOTE(hieu): read what the client is sending to the websocket and broadcast it to the hub
func (client *Client) readPump() {
	defer func() {
		client.hub.unregister <- client
		client.conn.Close()
	}()

	for {
		_, message, err := client.conn.ReadMessage()
		if err != nil {
			log.Println("cannot read message")
			break
		}
		client.hub.broadcast <- message
	}
}

func serveWebsocket(hub *Hub, ctx *gin.Context) {
	userid := ctx.GetInt("user_id")
	if client := hub.clients[userid]; client != nil {
		log.Println("client already connected: ", userid)
		ctx.AbortWithStatus(http.StatusUnauthorized)
		return
	}

	conn, err := upgrader.Upgrade(ctx.Writer, ctx.Request, nil)
	if err != nil {
		log.Println("failed to upgrade")
		return
	}

	client := &Client{hub: hub, conn: conn, inbox: make(chan []byte, 256), client_id: userid}
	client.hub.register <-client

	go client.writePump()
	go client.readPump()
}

func (hub *Hub) run() {
	for {
		select {
		case client := <-hub.register:
			hub.clients[client.client_id] = client
			log.Println("client register: ", client.client_id)
		case client := <-hub.unregister:
			if _, ok := hub.clients[client.client_id]; ok {
				log.Println("unregister client", client.client_id)
				delete(hub.clients, client.client_id)
				close(client.inbox)
			}
		case message := <-hub.broadcast:
			for id, client := range hub.clients {
				select {
				case client.inbox <-message:
					log.Println(string(message))
				default:
					close(client.inbox)
					delete(hub.clients, id)
					log.Println("close client", client.client_id)
				}
			}
		}
	}
}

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
	router.POST("/api/onboarding", requireAuth, handleSaveOnboarding)
	router.GET("/api/users/:id", getUser)
	router.GET("/api/user_sport/:id", getUserSport)
	router.GET("/api/user_availability/:id", getUserAvailability)
	router.DELETE("/api/users/:id", deleteUser)

	hub := &Hub{
		clients: make(map[int]*Client),
		broadcast: make(chan []byte),
		register: make(chan *Client),
		unregister: make(chan *Client),
	}

	go hub.run()
	router.GET("/ws", requireAuth, func(ctx *gin.Context) {serveWebsocket(hub, ctx)})

	fmt.Println("Server running on :8080")
	log.Println(router.Run(":8080"))
}
