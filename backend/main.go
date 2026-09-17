package main

import (
	"fmt"
	"net/http"
)

func main() {
	http.HandleFunc("/api/health", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "oooOK")
	})

	fmt.Println("Server running on :8080")

	http.ListenAndServe(":8080", nil)
}
