# 챗몽어스 (Chatmongus)

브라우저 기반 실시간 마피아 게임

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose

### Installation & Setup

1. **Install dependencies**
```bash
pnpm install
```

2. **Start Docker containers (PostgreSQL & Redis)**
```bash
make docker-up
# or
docker-compose up -d
```

3. **Setup environment variables**
```bash
# Backend environment
cp apps/backend/.env.example apps/backend/.env

# Frontend environment (if needed)
cp apps/frontend/.env.example apps/frontend/.env
```

4. **Start development servers**
```bash
# Start both frontend and backend
pnpm dev

# Or start separately
pnpm dev:frontend  # Frontend on http://localhost:3000
pnpm dev:backend   # Backend on http://localhost:3001
```

## 📦 Project Structure

```
claude-test-prj/
├── apps/
│   ├── frontend/          # React 19 + Vite + TypeScript
│   └── backend/           # NestJS + Socket.IO
├── packages/              # Shared packages
├── docker-compose.yml     # Docker services configuration
└── pnpm-workspace.yaml    # pnpm workspace configuration
```

## 🛠️ Tech Stack

### Backend
- NestJS
- Socket.IO (WebSocket)
- PostgreSQL (TypeORM)
- Redis (Session/Game state)
- JWT Authentication

### Frontend
- React 19
- TypeScript
- Tailwind CSS
- Zustand (State management)
- Socket.IO Client

## 📝 Available Commands

### Using Makefile
```bash
make help           # Show all available commands
make install        # Install dependencies
make dev           # Start development servers
make docker-up     # Start Docker containers
make docker-down   # Stop Docker containers
make build         # Build all packages
make test          # Run tests
make clean         # Clean node_modules and dist
```

### Using pnpm
```bash
pnpm dev           # Start both servers
pnpm dev:frontend  # Start frontend only
pnpm dev:backend   # Start backend only
pnpm build         # Build all packages
pnpm test          # Run all tests
pnpm lint          # Run linting
```

## 🔧 Services & Ports

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **PostgreSQL**: localhost:5432
  - User: chatmongus
  - Password: chatmongus123
  - Database: chatmongus_db
- **Redis**: localhost:6379
- **PgAdmin**: http://localhost:5050
  - Email: admin@chatmongus.com
  - Password: admin123

## 🎮 Game Features

- Real-time multiplayer gameplay
- Chat-based interactions
- Role assignment (Citizen/Impostor)
- Mission system
- Voting mechanism
- Map navigation
- Win conditions for both teams

## 📚 Documentation

- [Settings Documentation](./settings.md)
- [Development Guide](./CLAUDE.md)
- [Backend README](./apps/backend/README.md)
- [Frontend README](./apps/frontend/README.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## 📄 License

This project is private and proprietary.