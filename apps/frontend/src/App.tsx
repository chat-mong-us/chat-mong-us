import { useState } from 'react'
import { ThemeProvider } from './providers/ThemeProvider'
import { IntroPage } from './pages/IntroPage'
import { RoomListPage } from './pages/RoomListPage'
import { GameRoomPage } from './pages/GameRoomPage'
import { GamePlayPage } from './pages/GamePlayPage'
import { dummyRooms } from './data/dummyData'
import { PlayerRole, RoomStatus } from './types/game.types'

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null)
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null)
  const [isGameStarted, setIsGameStarted] = useState(false)
  const [playerRole, setPlayerRole] = useState<PlayerRole>(PlayerRole.CITIZEN)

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
    setIsGameStarted(false)
    // TODO: Socket.IO로 방 나가기 처리
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setCurrentRoomId(null)
    setIsGameStarted(false)
    // TODO: 서버와의 연결 해제
  }

  // 게임 시작 시뮬레이션 (개발용)
  const simulateGameStart = () => {
    setIsGameStarted(true)
    // 랜덤하게 역할 배정 (30% 확률로 임포스터)
    setPlayerRole(Math.random() < 0.3 ? PlayerRole.IMPOSTOR : PlayerRole.CITIZEN)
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
      ) : !isGameStarted ? (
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
      ) : (
        <GamePlayPage
          roomId={currentRoomId}
          roomTitle={getCurrentRoom().title}
          inviteCode={getCurrentRoom().inviteCode}
          currentUser={currentUser}
          playerRole={playerRole}
          onLeaveRoom={handleLeaveRoom}
        />
      )}
    </ThemeProvider>
  )
}

export default App