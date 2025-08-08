# 챗몽어스 데이터베이스 스키마

## 📊 ERD Overview

```
User (1) ─────── (N) Room (as host)
  │                    │
  │                    │
  └──── (N:1) ────────┘ (currentRoom)
  │
  ├──── (1:N) ──── GamePlayer
  │                     │
  │                     └──── (N:1) ──── Game
  │                                        │
  ├──── (1:N) ──── ChatMessage             │
  │                     │                   │
  │                     └──── (N:1) ────────┤
  │                                        │
  │                                        ├──── (1:N) ──── Mission
  │                                        ├──── (1:N) ──── GameEvent
  │                                        └──── (1:N) ──── Vote
  │
  └──── Room ──── (1:N) ──── Game
```

## 📁 Entity 구조

### 1. **User (users)**
사용자 정보를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| nickname | VARCHAR | 유저 닉네임 (Unique) |
| sessionId | VARCHAR | 세션 ID |
| isOnline | BOOLEAN | 온라인 상태 |
| socketId | VARCHAR | Socket.IO 연결 ID |
| currentRoom | FK(Room) | 현재 참여중인 방 |
| lastActiveAt | TIMESTAMP | 마지막 활동 시간 |
| createdAt | TIMESTAMP | 생성 시간 |
| updatedAt | TIMESTAMP | 수정 시간 |

### 2. **Room (rooms)**
게임방 정보를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| title | VARCHAR | 방 제목 |
| inviteCode | VARCHAR | 초대 코드 (Unique) |
| maxPlayers | INT | 최대 인원 (기본: 10) |
| password | VARCHAR | 비밀번호 (비공개방) |
| isPrivate | BOOLEAN | 비공개 여부 |
| status | ENUM | 방 상태 (waiting/playing/finished) |
| hostId | FK(User) | 방장 ID |
| closedAt | TIMESTAMP | 방 종료 시간 |
| createdAt | TIMESTAMP | 생성 시간 |
| updatedAt | TIMESTAMP | 수정 시간 |

### 3. **Game (games)**
게임 세션 정보를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| roomId | FK(Room) | 게임방 ID |
| status | ENUM | 게임 상태 (preparing/in_progress/voting/finished) |
| impostorCount | INT | 임포스터 수 (기본: 2) |
| missionCount | INT | 총 미션 수 (기본: 5) |
| completedMissions | INT | 완료된 미션 수 |
| timeLimit | INT | 제한 시간(초) (기본: 300) |
| startedAt | TIMESTAMP | 게임 시작 시간 |
| endedAt | TIMESTAMP | 게임 종료 시간 |
| result | ENUM | 게임 결과 (citizens_win/impostors_win/draw) |
| createdAt | TIMESTAMP | 생성 시간 |
| updatedAt | TIMESTAMP | 수정 시간 |

### 4. **GamePlayer (game_players)**
게임 참가자 정보를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| gameId | FK(Game) | 게임 ID |
| userId | FK(User) | 유저 ID |
| role | ENUM | 역할 (citizen/impostor) |
| status | ENUM | 상태 (alive/dead/disconnected) |
| currentLocation | ENUM | 현재 위치 (14개 장소) |
| isReady | BOOLEAN | 준비 상태 |
| completedMissions | INT | 완료한 미션 수 |
| killedBy | VARCHAR | 킬한 플레이어 ID |
| killedAt | TIMESTAMP | 사망 시간 |
| lastMoveAt | TIMESTAMP | 마지막 이동 시간 |
| votesReceived | INT | 받은 투표 수 |
| votedFor | VARCHAR | 투표한 대상 ID |
| createdAt | TIMESTAMP | 생성 시간 |
| updatedAt | TIMESTAMP | 수정 시간 |

### 5. **Mission (missions)**
미션 정보를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| gameId | FK(Game) | 게임 ID |
| type | ENUM | 미션 타입 (20가지) |
| location | ENUM | 미션 위치 |
| duration | INT | 완료 시간(초) (기본: 10) |
| isCompleted | BOOLEAN | 완료 여부 |
| completedBy | VARCHAR | 완료한 유저 ID |
| completedAt | TIMESTAMP | 완료 시간 |
| createdAt | TIMESTAMP | 생성 시간 |
| updatedAt | TIMESTAMP | 수정 시간 |

### 6. **ChatMessage (chat_messages)**
채팅 메시지를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| roomId | FK(Room) | 방 ID |
| userId | FK(User) | 유저 ID |
| type | ENUM | 메시지 타입 (user/system/game_event) |
| content | TEXT | 메시지 내용 |
| isCommand | BOOLEAN | 명령어 여부 |
| command | VARCHAR | 명령어 (/vote, /report 등) |
| createdAt | TIMESTAMP | 생성 시간 |

### 7. **GameEvent (game_events)**
게임 이벤트 로그를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| gameId | FK(Game) | 게임 ID |
| type | ENUM | 이벤트 타입 (14가지) |
| playerId | VARCHAR | 이벤트 발생 플레이어 |
| targetId | VARCHAR | 대상 플레이어 |
| metadata | JSONB | 추가 데이터 |
| createdAt | TIMESTAMP | 생성 시간 |

### 8. **Vote (votes)**
투표 세션 정보를 저장하는 테이블

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary Key |
| gameId | FK(Game) | 게임 ID |
| type | ENUM | 투표 타입 (emergency/report) |
| initiatorId | VARCHAR | 투표 시작한 플레이어 |
| reportedBodyId | VARCHAR | 신고된 시체 ID |
| votes | JSONB | 투표 내역 {voterId: targetId} |
| skipVoters | JSONB | 스킵 투표자 리스트 |
| ejectedPlayerId | VARCHAR | 추방된 플레이어 |
| wasImpostor | BOOLEAN | 추방자 임포스터 여부 |
| timeLimit | INT | 투표 제한시간(초) (기본: 60) |
| startedAt | TIMESTAMP | 시작 시간 |
| endedAt | TIMESTAMP | 종료 시간 |

## 🎮 Game Locations (14개)
- CAFETERIA (카페테리아)
- REACTOR (원자로)
- UPPER_ENGINE (상부 엔진)
- LOWER_ENGINE (하부 엔진)
- SECURITY (보안실)
- MEDBAY (의무실)
- ELECTRICAL (전기실)
- STORAGE (창고)
- ADMIN (관리실)
- COMMUNICATIONS (통신실)
- SHIELDS (실드)
- NAVIGATION (항법실)
- WEAPONS (무기고)
- O2 (산소실)

## 🎯 Mission Types (20개)
- WIRING (배선 연결)
- DOWNLOAD/UPLOAD (다운로드/업로드)
- SCAN (스캔)
- FUEL (연료 주입)
- CALIBRATE (보정)
- CHART_COURSE (항로 설정)
- STABILIZE (안정화)
- CLEAN_FILTER (필터 청소)
- EMPTY_GARBAGE (쓰레기 비우기)
- START_REACTOR (원자로 시작)
- UNLOCK_MANIFOLDS (매니폴드 잠금해제)
- PRIME_SHIELDS (실드 준비)
- CLEAR_ASTEROIDS (소행성 제거)
- ALIGN_ENGINE (엔진 정렬)
- DIVERT_POWER (전력 전환)
- FIX_WIRING (배선 수리)
- SUBMIT_SCAN (스캔 제출)
- SWIPE_CARD (카드 긁기)
- INSPECT_SAMPLE (샘플 검사)

## 📡 Event Types (14개)
- GAME_STARTED (게임 시작)
- GAME_ENDED (게임 종료)
- PLAYER_MOVED (플레이어 이동)
- MISSION_COMPLETED (미션 완료)
- PLAYER_KILLED (플레이어 사망)
- BODY_REPORTED (시체 발견)
- EMERGENCY_MEETING (긴급 회의)
- VOTING_STARTED (투표 시작)
- VOTING_ENDED (투표 종료)
- PLAYER_VOTED (플레이어 투표)
- PLAYER_EJECTED (플레이어 추방)
- PLAYER_DISCONNECTED (연결 끊김)
- PLAYER_RECONNECTED (재연결)