import { useState, useRef } from 'react';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GamePlayer, PlayerRole, PlayerStatus } from '../types/game.types';
import html2canvas from 'html2canvas';

interface GameEndPageProps {
  roomId: string;
  roomTitle: string;
  winnerTeam: 'IMPOSTOR' | 'CITIZEN';
  players: GamePlayer[];
  gameStats?: {
    duration: number;
    missionsCompleted: number;
    totalMissions: number;
    kills: number;
    votesCount: number;
  };
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

export function GameEndPage({
  roomId,
  roomTitle,
  winnerTeam,
  players,
  gameStats,
  onPlayAgain,
  onBackToLobby,
}: GameEndPageProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const impostors = players.filter(p => p.role === PlayerRole.IMPOSTOR);
  const citizens = players.filter(p => p.role === PlayerRole.CITIZEN);
  const survivors = players.filter(p => p.status === PlayerStatus.ALIVE);
  const deaths = players.filter(p => p.status === PlayerStatus.DEAD);

  const handleCapture = async () => {
    if (!resultRef.current) return;
    
    setIsCapturing(true);
    try {
      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#1f2937',
        scale: 2,
      });
      
      // 이미지 다운로드
      const link = document.createElement('a');
      link.download = `chatmongus-result-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('캡처 실패:', error);
    } finally {
      setIsCapturing(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}분 ${secs}초`;
  };

  return (
    <AppShell showRoomInfo={false}>
      <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-gray-900 to-black flex items-center justify-center p-4">
        <div className="max-w-4xl w-full space-y-6">
          {/* 결과 카드 */}
          <div ref={resultRef} className="bg-gray-800 rounded-2xl p-8 space-y-6">
            {/* 승리 팀 발표 */}
            <div className="text-center space-y-4">
              <div className="text-6xl animate-bounce">
                {winnerTeam === 'IMPOSTOR' ? '🔪' : '🛡️'}
              </div>
              <h1 className={`text-4xl font-bold ${
                winnerTeam === 'IMPOSTOR' 
                  ? 'text-impostor-500' 
                  : 'text-citizen-500'
              }`}>
                {winnerTeam === 'IMPOSTOR' ? '임포스터' : '시민'} 승리!
              </h1>
              <p className="text-gray-400">
                {winnerTeam === 'IMPOSTOR' 
                  ? '임포스터가 우주선을 장악했습니다' 
                  : '모든 임포스터를 찾아냈습니다'}
              </p>
            </div>

            {/* 게임 통계 */}
            {gameStats && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-gray-700 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-400">게임 시간</p>
                  <p className="text-lg font-bold text-white">{formatDuration(gameStats.duration)}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-400">미션 완료</p>
                  <p className="text-lg font-bold text-white">
                    {gameStats.missionsCompleted}/{gameStats.totalMissions}
                  </p>
                </div>
                <div className="bg-gray-700 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-400">킬 수</p>
                  <p className="text-lg font-bold text-impostor-500">{gameStats.kills}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-400">투표 횟수</p>
                  <p className="text-lg font-bold text-primary-500">{gameStats.votesCount}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-400">생존자</p>
                  <p className="text-lg font-bold text-green-500">
                    {survivors.length}/{players.length}
                  </p>
                </div>
              </div>
            )}

            {/* 플레이어 리스트 */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* 임포스터 팀 */}
              <Card className="bg-impostor-900/20 border-impostor-700">
                <div className="p-4 space-y-3">
                  <h3 className="text-lg font-bold text-impostor-400 flex items-center justify-between">
                    <span>임포스터</span>
                    <span className="text-2xl">🔪</span>
                  </h3>
                  <div className="space-y-2">
                    {impostors.map(player => (
                      <div
                        key={player.id}
                        className={`flex items-center justify-between p-2 rounded-lg ${
                          player.status === PlayerStatus.ALIVE
                            ? 'bg-impostor-800/20'
                            : 'bg-gray-700/50 opacity-60'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full ${player.avatarColor} flex items-center justify-center text-white font-bold`}>
                            {player.nickname[0].toUpperCase()}
                          </div>
                          <div>
                            <p className={`font-medium ${
                              player.status === PlayerStatus.ALIVE
                                ? 'text-white'
                                : 'text-gray-400 line-through'
                            }`}>
                              {player.nickname}
                            </p>
                            <p className="text-xs text-gray-500">
                              {player.status === PlayerStatus.ALIVE ? '생존' : '사망'}
                            </p>
                          </div>
                        </div>
                        {winnerTeam === 'IMPOSTOR' && player.status === PlayerStatus.ALIVE && (
                          <span className="text-yellow-500">👑</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* 시민 팀 */}
              <Card className="bg-citizen-900/20 border-citizen-700">
                <div className="p-4 space-y-3">
                  <h3 className="text-lg font-bold text-citizen-400 flex items-center justify-between">
                    <span>시민</span>
                    <span className="text-2xl">🛡️</span>
                  </h3>
                  <div className="space-y-2">
                    {citizens.map(player => (
                      <div
                        key={player.id}
                        className={`flex items-center justify-between p-2 rounded-lg ${
                          player.status === PlayerStatus.ALIVE
                            ? 'bg-citizen-800/20'
                            : 'bg-gray-700/50 opacity-60'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full ${player.avatarColor} flex items-center justify-center text-white font-bold`}>
                            {player.nickname[0].toUpperCase()}
                          </div>
                          <div>
                            <p className={`font-medium ${
                              player.status === PlayerStatus.ALIVE
                                ? 'text-white'
                                : 'text-gray-400 line-through'
                            }`}>
                              {player.nickname}
                            </p>
                            <p className="text-xs text-gray-500">
                              {player.status === PlayerStatus.ALIVE ? '생존' : '사망'}
                            </p>
                          </div>
                        </div>
                        {winnerTeam === 'CITIZEN' && player.status === PlayerStatus.ALIVE && (
                          <span className="text-yellow-500">👑</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            {/* MVP 섹션 (옵션) */}
            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-lg font-bold text-yellow-400 mb-3 flex items-center">
                <span className="mr-2">🏆</span>
                게임 하이라이트
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">최다 미션 완료</span>
                  <span className="text-white font-medium">탐정</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">최후 생존자</span>
                  <span className="text-white font-medium">{survivors[0]?.nickname || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">첫 사망자</span>
                  <span className="text-white font-medium">{deaths[0]?.nickname || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* 방 정보 */}
            <div className="text-center text-sm text-gray-500">
              <p>방 제목: {roomTitle}</p>
              <p>방 코드: {roomId}</p>
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="flex justify-center space-x-4">
            <Button
              variant="primary"
              size="lg"
              onClick={onPlayAgain}
              className="min-w-[150px]"
            >
              <span className="mr-2">🔄</span>
              다시하기
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={onBackToLobby}
              className="min-w-[150px]"
            >
              <span className="mr-2">🏠</span>
              로비로
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={handleCapture}
              disabled={isCapturing}
              className="min-w-[150px]"
            >
              <span className="mr-2">📸</span>
              {isCapturing ? '캡처 중...' : '결과 캡처'}
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}