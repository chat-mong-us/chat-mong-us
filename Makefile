# Makefile for Chatmongus Project

.PHONY: help install dev dev-backend dev-frontend build test docker-up docker-down docker-restart clean

# Default target
help:
	@echo "Available commands:"
	@echo "  make install        - Install all dependencies"
	@echo "  make dev           - Start both frontend and backend in dev mode"
	@echo "  make dev-backend   - Start only backend in dev mode"
	@echo "  make dev-frontend  - Start only frontend in dev mode"
	@echo "  make docker-up     - Start Docker containers (PostgreSQL, Redis)"
	@echo "  make docker-down   - Stop Docker containers"
	@echo "  make docker-restart - Restart Docker containers"
	@echo "  make build         - Build all packages"
	@echo "  make test          - Run all tests"
	@echo "  make clean         - Clean all node_modules and dist folders"

# Install dependencies
install:
	pnpm install

# Development
dev:
	pnpm dev

dev-backend:
	pnpm dev:backend

dev-frontend:
	pnpm dev:frontend

# Docker commands
docker-up:
	docker-compose up -d
	@echo "Waiting for services to be ready..."
	@sleep 5
	@echo "Services are running:"
	@echo "  PostgreSQL: localhost:5432"
	@echo "  Redis: localhost:6379"
	@echo "  PgAdmin: http://localhost:5050"

docker-down:
	docker-compose down

docker-restart: docker-down docker-up

docker-clean:
	docker-compose down -v
	@echo "All Docker volumes have been removed"

# Build
build:
	pnpm build

# Test
test:
	pnpm test

# Clean
clean:
	rm -rf node_modules
	rm -rf apps/*/node_modules
	rm -rf apps/*/dist
	rm -rf packages/*/node_modules
	rm -rf packages/*/dist
	@echo "Cleaned all node_modules and dist folders"

# Database migrations
db-migrate:
	cd apps/backend && pnpm typeorm migration:run

db-migrate-generate:
	cd apps/backend && pnpm typeorm migration:generate

# Quick start for development
start: docker-up install dev

# Check if Docker is running
check-docker:
	@docker ps > /dev/null 2>&1 || (echo "Docker is not running. Please start Docker first." && exit 1)