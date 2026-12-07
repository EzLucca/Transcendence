.PHONY: help dev build test clean frontend-install frontend-dev frontend-build frontend-lint backend-run backend-test backend-build up down logs

help: ## Show available commands
	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "%-20s %s\n", $$1, $$2}'

dev: ## Start the application with Docker Compose
	docker compose up --build

up: ## Start containers in the background
	docker compose up -d --build

down: ## Stop containers
	docker compose down

logs: ## Follow container logs
	docker compose logs -f

frontend-lint: 
	docker exec -it transcendence-frontend-1 sh -c "pnpm lint"
frontend-format: 
	docker exec -it transcendence-frontend-1 sh -c "pnpm format"

frontend-test:
	docker compose exec frontend pnpm format:check
	docker compose exec frontend pnpm lint
	docker compose exec frontend pnpm build

pretty:
	docker compose exec frontend pnpm prettier . --write

backend-run: ## Run the Go backend
	cd backend && go run .

backend-test: ## Run backend tests
	cd backend && go test ./...

backend-build: ## Build the Go backend
	cd backend && go build -o tmp/main .

test: backend-test ## Run tests

build: frontend-build backend-build ## Build frontend and backend

clean: ## Remove generated build artifacts
	rm -rf frontend/dist backend/tmp/main
