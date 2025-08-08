import { useState } from 'react'
import { ThemeProvider } from './providers/ThemeProvider'
import { IntroPage } from './pages/IntroPage'
import { RoomListPage } from './pages/RoomListPage'
import { GameRoomPage } from './pages/GameRoomPage'
import { GamePlayPage } from './pages/GamePlayPage'
import { GameEndPage } from './pages/GameEndPage'
import { dummyRooms } from './data/dummyData'
import { PlayerRole, RoomStatus, GamePlayer, PlayerStatus } from './types/game.types'

type GameState = 'lobby' | 'playing' | 'ended';

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null)
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null)
  const [gameState, setGameState] = useState<GameState>('lobby')
  const [playerRole, setPlayerRole] = useState<PlayerRole>(PlayerRole.CITIZEN)
  const [winnerTeam, setWinnerTeam] = useState<'IMPOSTOR' | 'CITIZEN' | null>(null)
  const [gamePlayers, setGamePlayers] = useState<GamePlayer[]>([])

  const handleEnterGame = (nickname: string) => {
    setCurrentUser(nickname)
    // TODO: 실제로는 여기서 서버에 연결
    console.log('User entered:', nickname)
  }

  const handleJoinRoom = (roomId: string) => {
    setCurrentRoomId(roomId)
    // TODO: 실제로는 여기서 Socket.IO로 방 참가
    console.log('Joining room:', roomId)
  }

  const handleLeaveRoom = () => {
    setCurrentRoomId(null)
    setGameState('lobby')
    setWinnerTeam(null)
    setGamePlayers([])
    // TODO: Socket.IO로 방 나가기 처리
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setCurrentRoomId(null)
    setGameState('lobby')
    setWinnerTeam(null)
    setGamePlayers([])
    // TODO: 서버와의 연결 해제
  }

  // 게임 시작 시뮬레이션 (개발용)
  const simulateGameStart = () => {
    setGameState('playing')
    // 랜덤하게 역할 배정 (30% 확률로 임포스터)
    const myRole = Math.random() < 0.3 ? PlayerRole.IMPOSTOR : PlayerRole.CITIZEN;
    setPlayerRole(myRole)
    
    // 더미 플레이어 생성
    const dummyPlayers: GamePlayer[] = [
      { id: '1', userId: 'user1', nickname: currentUser!, role: myRole, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-primary-500' },
      { id: '2', userId: 'user2', nickname: '탐정', role: PlayerRole.CITIZEN, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-blue-500' },
      { id: '3', userId: 'user3', nickname: '초보자', role: PlayerRole.CITIZEN, status: PlayerStatus.DEAD, isReady: true, avatarColor: 'bg-green-500' },
      { id: '4', userId: 'user4', nickname: '프로', role: PlayerRole.IMPOSTOR, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-red-500' },
      { id: '5', userId: 'user5', nickname: '관찰자', role: PlayerRole.CITIZEN, status: PlayerStatus.DEAD, isReady: true, avatarColor: 'bg-gray-500' },
    ];
    setGamePlayers(dummyPlayers);
  }

  // 게임 종료 시뮬레이션 (개발용)
  const simulateGameEnd = (winner: 'IMPOSTOR' | 'CITIZEN') => {
    setGameState('ended')
    setWinnerTeam(winner)
  }

  const handlePlayAgain = () => {
    setGameState('lobby')
    setWinnerTeam(null)
    // TODO: 서버에 다시하기 요청
  }

  const handleBackToLobby = () => {
    setGameState('lobby')
    setWinnerTeam(null)
    // TODO: 서버에 로비로 이동 요청
  }

  // 현재 방 정보 가져오기 (더미 데이터에서)
  const getCurrentRoom = () => {
    return dummyRooms.find(room => room.id === currentRoomId) || dummyRooms[0];
  }

  return (
    <ThemeProvider>
      {!currentUser ? (
        <IntroPage onEnter={handleEnterGame} />
      ) : !currentRoomId ? (
        <RoomListPage 
          currentUser={currentUser}
          onJoinRoom={handleJoinRoom}
          onLogout={handleLogout}
        />
      ) : gameState === 'lobby' ? (
        <div>
          <GameRoomPage
            roomId={currentRoomId}
            roomTitle={getCurrentRoom().title}
            inviteCode={getCurrentRoom().inviteCode}
            currentUser={currentUser}
            isHost={getCurrentRoom().hostNickname === currentUser}
            onLeaveRoom={handleLeaveRoom}
          />
          {/* 개발용 게임 시작 버튼 */}
          <button
            onClick={simulateGameStart}
            className="fixed bottom-4 left-4 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow-lg z-50"
          >
            [개발] 게임 시작
          </button>
        </div>
      ) : gameState === 'playing' ? (
        <div>
          <GamePlayPage
            roomId={currentRoomId}
            roomTitle={getCurrentRoom().title}
            inviteCode={getCurrentRoom().inviteCode}
            currentUser={currentUser}
            playerRole={playerRole}
            onLeaveRoom={handleLeaveRoom}
          />
          {/* 개발용 게임 종료 버튼 */}
          <div className="fixed bottom-4 left-4 flex space-x-2 z-50">
            <button
              onClick={() => simulateGameEnd('IMPOSTOR')}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-lg"
            >
              [개발] 임포스터 승리
            </button>
            <button
              onClick={() => simulateGameEnd('CITIZEN')}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow-lg"
            >
              [개발] 시민 승리
            </button>
          </div>
        </div>
      ) : gameState === 'ended' && winnerTeam ? (
        <GameEndPage
          roomId={currentRoomId}
          roomTitle={getCurrentRoom().title}
          winnerTeam={winnerTeam}
          players={gamePlayers}
          gameStats={{
            duration: 420, // 7분
            missionsCompleted: 8,
            totalMissions: 10,
            kills: 3,
            votesCount: 2,
          }}
          onPlayAgain={handlePlayAgain}
          onBackToLobby={handleBackToLobby}
        />
      ) : null}
    </ThemeProvider>
  )
}

export default App