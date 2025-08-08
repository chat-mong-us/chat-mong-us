import { useState, useEffect, useRef } from 'react';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AvatarBubble } from '../components/ui/AvatarBubble';
import { Modal } from '../components/ui/Modal';
import { Sheet } from '../components/ui/Sheet';
import { GamePlayer, PlayerStatus, ChatMessage } from '../types/game.types';
import { dummyPlayers, dummyMessages } from '../data/dummyData';

interface GameRoomPageProps {
  roomId: string;
  roomTitle: string;
  inviteCode: string;
  currentUser: string;
  isHost: boolean;
  onLeaveRoom: () => void;
}

export function GameRoomPage({ 
  roomId, 
  roomTitle, 
  inviteCode, 
  currentUser, 
  isHost,
  onLeaveRoom 
}: GameRoomPageProps) {
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);
  const [copied, setCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 더미 데이터 로드
    setPlayers(dummyPlayers);
    setMessages(dummyMessages);
  }, []);

  useEffect(() => {
    // 메시지 스크롤
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'current',
      nickname: currentUser,
      content: inputMessage,
      type: 'user',
      timestamp: new Date(),
      avatarColor: 'bg-primary-500',
    };

    setMessages([...messages, newMessage]);
    setInputMessage('');
  };

  const handleReady = () => {
    setIsReady(!isReady);
    // TODO: Socket.IO로 준비 상태 전송
    console.log('Ready state:', !isReady);
  };

  const handleStartGame = () => {
    // TODO: Socket.IO로 게임 시작 요청
    console.log('Starting game...');
  };

  const handleCopyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const canStartGame = () => {
    const readyPlayers = players.filter(p => p.isReady || p.nickname === currentUser);
    return isHost && readyPlayers.length >= 4 && readyPlayers.length === players.filter(p => p.status === PlayerStatus.ALIVE).length;
  };

  const getPlayerStatusBadge = (player: GamePlayer) => {
    if (player.status === PlayerStatus.DISCONNECTED) {
      return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">연결 끊김</span>;
    }
    if (player.nickname === currentUser && isHost) {
      return <span className="px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300">방장</span>;
    }
    if (player.isReady) {
      return <span className="px-2 py-1 text-xs rounded-full bg-citizen-100 text-citizen-700 dark:bg-citizen-900 dark:text-citizen-300">준비완료</span>;
    }
    return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">대기중</span>;
  };

  return (
    <AppShell
      roomCode={inviteCode}
      showRoomInfo
      onBack={onLeaveRoom}
    >
      <div className="flex h-[calc(100vh-64px)]">
        {/* 왼쪽: 플레이어 목록 */}
        <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          {/* 방 정보 헤더 */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{roomTitle}</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  title="초대 코드"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.032 4.026a9.001 9.001 0 01-7.432 0m9.032-4.026A9.001 9.001 0 0112 3c-4.474 0-8.268 3.12-9.032 7.326m0 0A9.001 9.001 0 0012 21c4.474 0 8.268-3.12 9.032-7.326" />
                  </svg>
                </button>
                <button
                  onClick={() => setShowSettingsSheet(true)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  title="설정"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                플레이어 {players.length}/10
              </span>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 rounded-full text-xs font-semibold">
                대기중
              </span>
            </div>
          </div>

          {/* 플레이어 목록 */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {players.map((player) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                    player.status === PlayerStatus.DISCONNECTED
                      ? 'bg-gray-50 dark:bg-gray-700/50 opacity-50'
                      : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full ${player.avatarColor} flex items-center justify-center text-white font-semibold`}>
                      {player.nickname[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {player.nickname}
                        {player.nickname === currentUser && ' (나)'}
                      </p>
                    </div>
                  </div>
                  {getPlayerStatusBadge(player)}
                </div>
              ))}
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            {isHost ? (
              <Button
                className="w-full"
                size="lg"
                disabled={!canStartGame()}
                onClick={handleStartGame}
              >
                게임 시작 ({players.filter(p => p.isReady).length}/{players.length - 1} 준비완료)
              </Button>
            ) : (
              <Button
                className="w-full"
                size="lg"
                variant={isReady ? 'secondary' : 'primary'}
                onClick={handleReady}
              >
                {isReady ? '준비 취소' : '준비'}
              </Button>
            )}
            <Button
              className="w-full"
              variant="ghost"
              onClick={() => setShowLeaveModal(true)}
            >
              방 나가기
            </Button>
          </div>
        </div>

        {/* 오른쪽: 채팅 */}
        <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
          {/* 채팅 메시지 영역 */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.userId === 'current' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-2 max-w-[70%] ${message.userId === 'current' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                    {message.type === 'user' && (
                      <div className={`w-8 h-8 rounded-full ${message.avatarColor} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>
                        {message.nickname[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      {message.type === 'user' && (
                        <p className={`text-xs text-gray-500 dark:text-gray-400 mb-1 ${message.userId === 'current' ? 'text-right' : ''}`}>
                          {message.nickname}
                        </p>
                      )}
                      <div
                        className={`px-3 py-2 rounded-lg ${
                          message.type === 'system'
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 italic text-sm'
                            : message.type === 'game_event'
                            ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 font-medium'
                            : message.userId === 'current'
                            ? 'bg-primary-500 text-white'
                            : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                        }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* 채팅 입력 */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="메시지를 입력하세요..."
                className="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
              />
              <Button onClick={handleSendMessage}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 초대 코드 모달 */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="친구 초대하기"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            아래 초대 코드를 친구에게 공유하세요
          </p>
          <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <p className="text-center text-2xl font-mono font-bold text-primary-600 dark:text-primary-400">
              {inviteCode}
            </p>
          </div>
          <Button
            className="w-full"
            onClick={handleCopyInviteCode}
            variant={copied ? 'secondary' : 'primary'}
          >
            {copied ? '복사됨!' : '초대 코드 복사'}
          </Button>
        </div>
      </Modal>

      {/* 방 나가기 확인 모달 */}
      <Modal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        title="방 나가기"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            정말로 방을 나가시겠습니까?
            {isHost && ' 방장이 나가면 방이 삭제됩니다.'}
          </p>
          <div className="flex space-x-2">
            <Button
              className="flex-1"
              variant="secondary"
              onClick={() => setShowLeaveModal(false)}
            >
              취소
            </Button>
            <Button
              className="flex-1"
              variant="primary"
              onClick={onLeaveRoom}
            >
              나가기
            </Button>
          </div>
        </div>
      </Modal>

      {/* 설정 시트 */}
      <Sheet
        isOpen={showSettingsSheet}
        onClose={() => setShowSettingsSheet(false)}
        title="방 설정"
      >
        <div className="space-y-6">
          {isHost ? (
            <>
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">게임 설정</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">임포스터 수</span>
                    <select className="px-3 py-1 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm">
                      <option value="1">1명</option>
                      <option value="2">2명</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">미션 개수</span>
                    <select className="px-3 py-1 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm">
                      <option value="3">3개</option>
                      <option value="5">5개</option>
                      <option value="7">7개</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">턴 시간</span>
                    <select className="px-3 py-1 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm">
                      <option value="60">60초</option>
                      <option value="90">90초</option>
                      <option value="120">120초</option>
                    </select>
                  </div>
                </div>
              </div>
              <Button className="w-full">설정 저장</Button>
            </>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400">
              방장만 설정을 변경할 수 있습니다.
            </p>
          )}
        </div>
      </Sheet>
    </AppShell>
  );
}