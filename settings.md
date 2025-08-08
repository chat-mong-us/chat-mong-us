# 프로젝트 설정 문서

## 프로젝트 개요
- **프로젝트명**: claude-test-prj
- **구조**: Monorepo (pnpm workspace)
- **프론트엔드**: React 19 + Vite + TypeScript + Tailwind CSS
- **백엔드**: NestJS + TypeScript

## 기술 스택

### Frontend (`/apps/frontend`)
- **Framework**: React 19
- **Build Tool**: Vite 5.4.0
- **Language**: TypeScript 5.5.0
- **Styling**: Tailwind CSS 3.4.17
- **Port**: 3000

### Backend (`/apps/backend`)
- **Framework**: NestJS 10.0.0
- **Language**: TypeScript 5.1.3
- **Platform**: Node.js (Express)
- **Port**: 3001
- **API Prefix**: `/api`

## 패키지 매니저
- **pnpm** 8.15.1
- Workspace 설정: `pnpm-workspace.yaml`
- 의존성 설치: `pnpm install`

## 개발 환경 요구사항
- Node.js >= 18.0.0
- pnpm >= 8.0.0

## 프로젝트 구조
```
claude-test-prj/
├── apps/
│   ├── frontend/              # React 애플리케이션
│   │   ├── src/
│   │   │   ├── App.tsx       # 메인 컴포넌트
│   │   │   ├── main.tsx      # 엔트리 포인트
│   │   │   └── index.css     # Tailwind CSS
│   │   ├── index.html
│   │   ├── vite.config.ts    # Vite 설정
│   │   ├── tailwind.config.js
│   │   ├── postcss.config.js
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── backend/               # NestJS API 서버
│       ├── src/
│       │   ├── main.ts       # 서버 엔트리 포인트
│       │   ├── app.module.ts
│       │   ├── app.controller.ts
│       │   └── app.service.ts
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── package.json
│
├── packages/                  # 공유 패키지 (현재 비어있음)
├── pnpm-workspace.yaml       # pnpm workspace 설정
├── package.json              # 루트 package.json
├── tsconfig.json             # 루트 TypeScript 설정
├── .eslintrc.js              # ESLint 설정
├── .prettierrc               # Prettier 설정
├── .gitignore
├── .npmrc                    # pnpm 설정
└── .nvmrc                    # Node 버전 (20)
```

## 주요 스크립트 명령어

### 루트 레벨 명령어
```bash
# 개발 서버 실행 (프론트엔드 & 백엔드 동시)
pnpm dev

# 프론트엔드만 실행
pnpm dev:frontend

# 백엔드만 실행
pnpm dev:backend

# 전체 빌드
pnpm build

# 전체 테스트
pnpm test

# 전체 린트
pnpm lint
```

### Frontend 명령어 (`apps/frontend`)
```bash
pnpm --filter @claude-test-prj/frontend dev      # 개발 서버
pnpm --filter @claude-test-prj/frontend build    # 프로덕션 빌드
pnpm --filter @claude-test-prj/frontend lint     # 린트 검사
pnpm --filter @claude-test-prj/frontend preview  # 빌드 미리보기
```

### Backend 명령어 (`apps/backend`)
```bash
pnpm --filter @claude-test-prj/backend dev       # 개발 서버 (watch 모드)
pnpm --filter @claude-test-prj/backend build     # 프로덕션 빌드
pnpm --filter @claude-test-prj/backend start     # 프로덕션 실행
pnpm --filter @claude-test-prj/backend test      # 테스트 실행
pnpm --filter @claude-test-prj/backend lint      # 린트 검사
```

## 설정 파일 상세

### Vite 설정 (`apps/frontend/vite.config.ts`)
- React 플러그인 사용
- 개발 서버 포트: 3000
- API 프록시: `/api` → `http://localhost:3001`

### NestJS 설정 (`apps/backend/src/main.ts`)
- API 글로벌 prefix: `/api`
- CORS 활성화
- 서버 포트: 3001

### Tailwind CSS 설정 (`apps/frontend/tailwind.config.js`)
- Content paths: `./index.html`, `./src/**/*.{js,ts,jsx,tsx}`
- 기본 Tailwind 설정 사용

### TypeScript 설정
- **Frontend**: ES2020 타겟, React JSX, strict 모드
- **Backend**: CommonJS 모듈, ES2021 타겟, 데코레이터 지원

### ESLint & Prettier
- TypeScript ESLint 규칙 적용
- Prettier 통합
- 코드 스타일: 세미콜론 사용, 싱글 쿼트, trailing comma

## API 연동
- Frontend는 Vite 프록시를 통해 `/api/*` 요청을 백엔드로 전달
- Backend는 `/api/hello` 엔드포인트 제공
- Frontend의 `App.tsx`에서 백엔드 API 호출 예제 포함

## 환경 변수
- `.env` 파일들은 `.gitignore`에 추가됨
- 필요시 각 앱 디렉토리에 `.env` 파일 생성 가능

## Git 설정
- `.gitignore` 파일 설정 완료
- node_modules, dist, build 등 제외
- 환경 변수 파일 제외

## 추가 개발 가이드
1. 새로운 패키지 추가시 해당 workspace에서 실행
   ```bash
   pnpm --filter @claude-test-prj/frontend add [package-name]
   pnpm --filter @claude-test-prj/backend add [package-name]
   ```

2. 공유 패키지 생성시 `/packages` 디렉토리 활용

3. 모든 workspace 업데이트
   ```bash
   pnpm update -r
   ```

## 시작하기
```bash
# 의존성 설치
pnpm install

# 개발 서버 실행
pnpm dev
```

프론트엔드: http://localhost:3000
백엔드 API: http://localhost:3001/api