# CLAUDE.md - 프로젝트 작업 가이드

## 프로젝트 정보
- **프로젝트명**: claude-test-prj
- **구조**: pnpm 기반 Monorepo
- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS (포트 3000)
- **Backend**: NestJS + TypeScript (포트 3001)

## 중요 명령어
```bash
# 개발 서버 실행
pnpm dev

# 린트 검사
pnpm lint

# 테스트 실행
pnpm test

# 빌드
pnpm build
```

## 프로젝트 구조
```
/apps/frontend - React 애플리케이션
/apps/backend - NestJS API 서버
/packages - 공유 패키지 (현재 비어있음)
```

## 챗몽어스(Chatmongus) 게임 개발 작업 목록

### 백엔드 (NestJS)

#### 1. 기본 인프라 설정
- [ ] Socket.IO 게이트웨이 설정
- [ ] Redis 연동 (세션/게임 상태 관리)
- [ ] PostgreSQL 데이터베이스 설정
- [ ] Class-Validator, DTO 설정
- [ ] Guards & Interceptors 설정

#### 2. 핵심 모듈 구현
- [ ] **AuthModule**
  - [ ] 닉네임 기반 임시 인증 (UUID 세션)
  - [ ] 게스트 인증 처리
  - [ ] 재입장 처리 로직

- [ ] **RoomModule**
  - [ ] 게임방 생성/삭제 API
  - [ ] 방 리스트 조회 API
  - [ ] 비공개 방 비밀번호 검증
  - [ ] 방 정원 관리
  - [ ] 입장/퇴장 처리
  - [ ] 초대 코드 시스템

- [ ] **GameModule**
  - [ ] 게임 시작/준비 상태 관리
  - [ ] 직업 랜덤 배정 (임포스터/시민)
  - [ ] 미션 시스템 구현
  - [ ] 위치 이동 & 쿨타임 관리
  - [ ] 투표 시스템 (시작/종료/집계)
  - [ ] 유저 상태 업데이트 (생존/사망/위치)
  - [ ] 승리 조건 판정 로직

- [ ] **ChatModule**
  - [ ] 실시간 채팅 송수신
  - [ ] 시스템 메시지 브로드캐스트
  - [ ] 채팅 명령어 처리 (/vote, /report)

### 프론트엔드 (React 19 + TypeScript)

#### 1. 기본 설정
- [ ] React Router 설정
- [ ] Socket.IO 클라이언트 설정
- [ ] Zustand 상태 관리 설정
- [x] 다크모드 시스템 구현 (ThemeProvider 완료)

#### 2. 페이지 구현
- [x] **인트로 페이지**
  - [x] 닉네임 입력창
  - [x] 로고 & 입장 버튼

- [x] **게임방 리스트 페이지**
  - [x] 방 목록 테이블
  - [x] 검색/필터 기능
  - [x] 방 생성 모달
  - [x] 비밀방 입장 처리

- [x] **게임 준비방**
  - [x] 참여자 리스트
  - [x] 실시간 채팅창
  - [x] 준비/시작 버튼
  - [x] 방 정보 표시

- [x] **게임 진행 화면**
  - [x] 게임 진행률 표시
  - [x] 내 정보 패널 (직업/위치)
  - [x] 게임 콘솔 버튼들
  - [x] 미션 수행 모달
  - [x] 맵 이동 모달
  - [x] 투표 모달
  - [ ] 스킬 사용 모달

- [x] **게임 종료 페이지**
  - [x] 승패 결과 표시
  - [x] 생존자/사망자 리스트
  - [x] 자동 이동 타이머

#### 3. 공통 컴포넌트
- [x] 채팅 컴포넌트 (ChatPanel)
- [x] 모달 컴포넌트 (Modal)
- [ ] 토스트 알림
- [ ] 타이머 컴포넌트
- [x] 프로그레스바 (Progress)

### 개발 환경 설정

#### 1. 데이터베이스 & 캐시
- [ ] PostgreSQL Docker 설정
- [ ] Redis Docker 설정
- [ ] TypeORM 엔티티 설계
- [ ] 마이그레이션 설정

#### 2. 환경 변수
- [ ] Backend .env 설정
- [ ] Frontend .env 설정
- [ ] Docker-compose 설정

#### 3. 테스트 환경
- [ ] Jest 설정 (Backend)
- [ ] Vitest 설정 (Frontend)
- [ ] E2E 테스트 설정

### 게임 로직 상세

#### 1. 실시간 통신 이벤트
- [ ] 방 입장/퇴장 이벤트
- [ ] 게임 시작/종료 이벤트
- [ ] 위치 이동 이벤트
- [ ] 미션 수행 이벤트
- [ ] 투표 시작/종료 이벤트
- [ ] 채팅 메시지 이벤트
- [ ] 시체 발견/신고 이벤트
- [ ] 킬 이벤트

#### 2. 게임 상태 관리
- [ ] 유저 세션 관리
- [ ] 방 상태 관리
- [ ] 게임 진행 상태 관리
- [ ] 미션 진행률 관리

## 공유 패키지 구조
- `@claude-test-prj/types` - 게임 관련 공통 TypeScript 타입 (User, Room, Game, Chat 등)
- `@claude-test-prj/constants` - 게임 상수 (직업, 위치, 미션 타입 등)
- `@claude-test-prj/dto` - 공통 DTO (Request/Response)

## 개발 우선순위

### 현재까지 완료된 작업
✅ **프론트엔드 UI/UX 구현**
- 모든 페이지 UI 구현 완료 (인트로, 방 리스트, 게임방, 게임 진행, 게임 종료)
- 다크모드 시스템 구현
- 공통 UI 컴포넌트 구현 (Button, Card, Modal, Sheet, Progress 등)
- 미션 게임 컴포넌트 구현 (CardSwipe, NumberPad, PatternMatch, WireConnect)
- 채팅 UI 구현
- 투표 시스템 UI 구현

### 앞으로 해야 할 작업

#### Phase 1: 백엔드 기본 인프라 설정 (최우선) ✅ 완료
1. **NestJS 프로젝트 초기 설정**
   - [x] Socket.IO 게이트웨이 모듈 설정
   - [x] CORS 설정
   - [x] 환경변수 설정 (.env)

2. **데이터베이스 & 캐시 설정**
   - [x] PostgreSQL Docker 컨테이너 설정
   - [x] Redis Docker 컨테이너 설정
   - [ ] TypeORM 설정 및 연결 (진행 예정)
   - [x] Docker Compose 파일 작성

3. **프론트엔드 연동 준비**
   - [x] Socket.IO 클라이언트 패키지 설치
   - [x] API 통신을 위한 axios 설치
   - [x] 환경변수 설정 (API URL 등)

#### Phase 2: 핵심 백엔드 모듈 구현 ✅ 완료
1. **AuthModule (인증)**
   - [x] 닉네임 기반 임시 세션 생성
   - [x] UUID 기반 유저 식별
   - [x] JWT 토큰 인증
   - [x] 재접속 처리

2. **RoomModule (게임방)**
   - [x] 방 생성/삭제 API
   - [x] 방 목록 조회 API
   - [x] 방 입장/퇴장 로직
   - [x] 방장 권한 관리
   - [x] 초대 코드 생성

3. **ChatModule (채팅)**
   - [x] 채팅 메시지 저장 서비스
   - [x] 시스템 메시지 처리
   - [x] 채팅 히스토리 관리

#### Phase 3: 게임 로직 구현 ✅ 완료
1. **GameModule (게임 핵심)**
   - [x] 게임 시작/종료 로직
   - [x] 직업 배정 시스템 (임포스터/시민)
   - [x] 미션 진행률 관리
   - [x] 투표 시스템 백엔드
   - [x] 킬/리포트 시스템
   - [x] 승리 조건 판정

2. **실시간 이벤트 처리** ✅ 완료
   - [x] 위치 이동 동기화
   - [x] 게임 상태 브로드캐스트
   - [x] Socket.IO Gateway와 Service 연동

#### Phase 4: 프론트엔드 통합
1. **상태 관리 설정**
   - [ ] React Router 설정 (현재는 상태 기반 라우팅)
   - [ ] Zustand store 구현
   - [ ] Socket.IO 이벤트 핸들러 구현

2. **API 연동**
   - [ ] 백엔드 API 호출 로직 구현
   - [ ] 실시간 Socket 이벤트 연결
   - [ ] 에러 처리 및 재연결 로직

#### Phase 5: 추가 기능 및 최적화
1. **추가 기능**
   - [ ] 스킬 사용 모달 구현
   - [ ] 토스트 알림 시스템
   - [ ] 타이머 컴포넌트
   - [ ] 사운드 효과

2. **테스트 및 최적화**
   - [ ] Jest 유닛 테스트
   - [ ] E2E 테스트
   - [ ] 성능 최적화
   - [ ] 보안 강화

## 기술 스택 확정
- **Backend**: NestJS, Socket.IO, TypeORM, PostgreSQL, Redis
- **Frontend**: React 19, TypeScript, Tailwind CSS, Zustand, Socket.IO Client
- **공통**: pnpm workspace, ESLint, Prettier

## 참고 사항
- Socket.IO 이벤트 네이밍 규칙: `game:action` (예: `game:start`, `chat:message`)
- 모든 API는 `/api` prefix 사용
- 게임 상태는 Redis에 저장, 게임 기록은 PostgreSQL에 저장
- 프론트엔드 상태는 Zustand로 관리, 서버 상태와 동기화 유지

---
*이 문서는 프로젝트 진행에 따라 지속적으로 업데이트됩니다.*