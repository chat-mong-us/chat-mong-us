# Frontend 개발 진행 로그

## 2024-08-20 이전 - 초기 UI/UX 구현

### 1. 페이지 구현
**Why**: 게임 플로우에 따른 모든 화면을 미리 구현하여 전체적인 UX 검증

**What**:
- IntroPage: 닉네임 입력 및 게임 입장
- RoomListPage: 방 목록 조회 및 방 생성/입장
- GameRoomPage: 게임 준비방 (채팅, 준비 상태 관리)
- GamePlayPage: 게임 진행 화면 (미션, 투표, 맵 이동)
- GameEndPage: 게임 결과 표시

**Result**:
- ✅ 모든 페이지 UI 구현 완료
- ✅ 상태 기반 라우팅으로 페이지 전환 구현
- ✅ 더미 데이터로 UI 동작 확인 가능

### 2. UI 컴포넌트 시스템
**Why**: 일관된 디자인 시스템과 재사용 가능한 컴포넌트 필요

**What**:
- 기본 컴포넌트: Button, Card, Modal, Sheet, Progress, FAB
- 게임 전용: AvatarBubble, ChatPanel, VotingPanel
- 미션 게임: CardSwipeGame, NumberPadGame, PatternMatchGame, WireConnectGame

**Result**:
- ✅ Tailwind CSS 기반 디자인 시스템 구축
- ✅ 다크모드 지원 (ThemeProvider)
- ✅ 4종의 미니게임 구현 완료

### 3. 타입 시스템
**Why**: TypeScript를 활용한 타입 안정성 확보

**What**:
- game.types.ts: Room, Player, GameStatus 등 핵심 타입 정의
- 컴포넌트 Props 인터페이스 정의

**Result**:
- ✅ 게임 도메인 타입 정의 완료
- ✅ 컴포넌트 간 타입 안정성 확보

---

## 2024-08-20 - Phase 1: 백엔드 연동 준비

### 1. Socket.IO 클라이언트 설치
**Why**: 실시간 게임 이벤트 처리를 위한 WebSocket 통신 필요

**What**: 
- socket.io-client 패키지 설치
- Socket 연결 관리 서비스 구현
- useSocket 커스텀 훅 구현

**Result**: 
- ✅ socket.io-client 4.8.1 설치 완료
- ✅ src/services/socket.service.ts 생성
  - 싱글톤 패턴으로 Socket 연결 관리
  - 자동 재연결 설정
  - 게임 관련 메서드 구현 (joinGame, createRoom, sendChat 등)
- ✅ src/hooks/useSocket.ts 생성
  - React 컴포넌트에서 Socket 사용을 위한 훅
  - 연결 상태 관리

### 2. HTTP 통신 설정
**Why**: RESTful API 호출을 위한 HTTP 클라이언트 필요

**What**:
- axios 설치 및 인스턴스 설정
- API 엔드포인트 관리
- 인터셉터를 통한 에러 핸들링
- 환경변수 설정

**Result**: 
- ✅ axios 1.11.0 설치 완료
- ✅ src/services/api.service.ts 생성
  - API 인스턴스 설정 (baseURL, timeout)
  - Request/Response 인터셉터 구현
  - Auth, Room, Game, Stats 엔드포인트 메서드 구현
- ✅ 환경변수 파일 생성
  - .env 파일 생성 (VITE_API_URL, VITE_SOCKET_URL)
  - .env.example 파일 생성

---

## 다음 작업 예정
1. React Router 도입 (현재 상태 기반 → URL 기반 라우팅)
2. Zustand 상태 관리 구현
3. Socket 이벤트와 컴포넌트 연동
4. API 호출과 상태 관리 통합