# Backend 개발 진행 로그

## 2024-08-20 - Phase 1: 백엔드 인프라 설정

### 1. 필수 패키지 설치
**Why**: NestJS 백엔드에서 실시간 통신, 데이터베이스 연결, 캐싱 기능을 구현하기 위한 필수 패키지들이 필요함

**What**: 
- Socket.IO 관련: `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io`
- 데이터베이스: `@nestjs/typeorm`, `typeorm`, `pg`
- 캐싱: `ioredis`, `cache-manager`, `cache-manager-ioredis`
- 유틸리티: `@nestjs/config`, `class-validator`, `class-transformer`

**Result**: 
- ✅ NestJS 10 버전과 호환되는 패키지들 설치 완료
- ⚠️ 버전 호환성 이슈 해결 (NestJS 10과 매칭되는 websockets 10.4.20 버전 사용)

### 2. Docker Compose 설정
**Why**: 개발 환경에서 일관된 데이터베이스와 캐시 서비스를 제공하기 위함

**What**:
- PostgreSQL 16 (포트: 5432)
- Redis 7 (포트: 6379)  
- Adminer (포트: 8080) - DB 관리 도구

**Result**:
- ✅ docker-compose.yml 파일 생성 완료
- 데이터베이스 정보:
  - DB명: chatmongus
  - 사용자: chatmongus
  - 비밀번호: chatmongus123

### 3. 환경변수 설정
**Why**: 민감한 정보와 설정값을 코드에서 분리하여 관리

**What**: 
- 애플리케이션 포트 (3001)
- 데이터베이스 연결 정보
- Redis 연결 정보
- CORS 설정
- 세션 시크릿

**Result**: 
- ✅ .env 파일이 이미 존재하여 활용
- 데이터베이스 연결 정보 확인 완료

### 4. Socket.IO 게이트웨이 구현
**Why**: 실시간 게임 이벤트 처리를 위한 WebSocket 서버 필요

**What**:
- GameGateway 클래스 생성
- 기본 이벤트 핸들러 구현:
  - user:join - 유저 입장
  - room:create/join/leave - 방 관리
  - chat:message - 채팅
  - game:ready/start - 게임 진행

**Result**:
- ✅ src/gateway/game.gateway.ts 생성
- ✅ src/gateway/gateway.module.ts 생성
- ✅ AppModule에 GatewayModule 연결
- ✅ CORS 설정 및 기본 이벤트 핸들러 구현 완료

---

## 2024-08-20 - Phase 2: 핵심 백엔드 모듈 구현

### 1. AuthModule (인증)
**Why**: 유저 인증 및 세션 관리를 위한 모듈 필요

**What**:
- JWT 기반 인증 시스템
- 닉네임 기반 간단한 로그인
- 세션 관리 및 재접속 처리
- Socket ID 관리

**Result**:
- ✅ src/modules/auth/auth.module.ts
- ✅ src/modules/auth/auth.service.ts
- ✅ src/modules/auth/auth.controller.ts
- ✅ JWT Guard 구현
- ✅ Login DTO 생성

### 2. RoomModule (방 관리)
**Why**: 게임방 생성, 입장, 관리 기능 필요

**What**:
- 방 생성/삭제 기능
- 방 목록 조회
- 방 입장/퇴장 처리
- 비밀번호 방 지원
- 초대 코드 시스템

**Result**:
- ✅ src/modules/room/room.module.ts
- ✅ src/modules/room/room.service.ts
- ✅ src/modules/room/room.controller.ts
- ✅ Create/Join Room DTO 생성
- ✅ bcrypt를 이용한 비밀번호 암호화

### 3. ChatModule (채팅)
**Why**: 실시간 채팅 기능 구현

**What**:
- 채팅 메시지 저장
- 시스템 메시지 처리
- 방별 채팅 히스토리 관리

**Result**:
- ✅ src/modules/chat/chat.module.ts
- ✅ src/modules/chat/chat.service.ts
- ✅ 유저/시스템 메시지 구분

### 4. GameModule (게임 로직)
**Why**: 게임 진행을 위한 핵심 로직 구현

**What**:
- 게임 생성 및 역할 배정
- 플레이어 위치 이동
- 킬/투표 시스템
- 미션 완료 처리
- 승리 조건 판정

**Result**:
- ✅ src/modules/game/game.module.ts
- ✅ src/modules/game/game.service.ts
- ✅ src/modules/game/game.controller.ts
- ✅ 임포스터/시민 역할 배정 로직
- ✅ 승리 조건 체크 로직

### 5. 모듈 통합
**Why**: 모든 모듈을 AppModule에 연결

**What**:
- AppModule에 모든 모듈 import
- 의존성 주입 설정

**Result**:
- ✅ AppModule 업데이트 완료
- ✅ 모든 모듈 연결 완료

---

## 2024-08-20 - Phase 3: Gateway와 Service 통합

### 1. Socket.IO Gateway 서비스 연동
**Why**: Gateway가 단독으로 동작하지 않고 실제 비즈니스 로직과 연동 필요

**What**:
- Gateway에 모든 서비스 의존성 주입
- 각 이벤트 핸들러를 서비스 메서드와 연결
- 인증 체크 로직 추가
- 에러 핸들링 구현

**Result**:
- ✅ GameGateway에 AuthService, RoomService, ChatService, GameService 주입
- ✅ GatewayModule에 필요한 모듈 import
- ✅ 연결/해제 시 유저 상태 업데이트
- ✅ Socket ID 기반 유저 추적

### 2. 실시간 이벤트 핸들러 구현
**Why**: 게임 진행을 위한 실시간 통신 구현

**What**:
- user:join - JWT 토큰 검증 및 재접속 처리
- room:create/join/leave - 방 관리 서비스 연동
- chat:message - 채팅 메시지 저장 및 브로드캐스트
- game:start - 게임 생성 및 역할 배정
- game:move/kill/vote - 게임 액션 처리

**Result**:
- ✅ 모든 이벤트 핸들러 서비스 연동 완료
- ✅ 방별 Socket 룸 관리
- ✅ 시스템 메시지 자동 생성
- ✅ 게임 상태 실시간 브로드캐스트
- ✅ 개별 플레이어 역할 전송

### 3. 에러 처리 및 로깅
**Why**: 안정적인 서비스 운영을 위한 에러 처리

**What**:
- Try-catch 블록으로 모든 핸들러 보호
- 에러 발생 시 클라이언트에 에러 이벤트 전송
- 상세한 로깅 구현

**Result**:
- ✅ 모든 핸들러에 에러 처리 구현
- ✅ Logger를 통한 상세 로그 기록
- ✅ 클라이언트 친화적 에러 메시지

---

## 다음 작업 예정
1. 프론트엔드 React Router 설정
2. Zustand 상태 관리 구현
3. Socket.IO 클라이언트 연동
4. Redis 캐싱 구현
5. 테스트 환경 구축