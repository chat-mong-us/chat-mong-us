import { useState, useEffect, useRef } from 'react';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Sheet } from '../components/ui/Sheet';
import { FAB } from '../components/ui/FAB';
import { Progress } from '../components/ui/Progress';
import { AvatarBubble } from '../components/ui/AvatarBubble';
import { WireConnectGame } from '../components/missions/WireConnectGame';
import { CardSwipeGame } from '../components/missions/CardSwipeGame';
import { NumberPadGame } from '../components/missions/NumberPadGame';
import { PatternMatchGame } from '../components/missions/PatternMatchGame';
import { VotingPanel } from '../components/game/VotingPanel';
import {
  GamePlayer,
  PlayerRole,
  PlayerStatus,
  ChatMessage,
  Mission,
  MissionStatus,
  Location,
  GamePhase,
} from '../types/game.types';

interface GamePlayPageProps {
  roomId: string;
  roomTitle: string;
  inviteCode: string;
  currentUser: string;
  playerRole: PlayerRole;
  onLeaveRoom: () => void;
}

export function GamePlayPage({
  roomId,
  roomTitle,
  inviteCode,
  currentUser,
  playerRole,
  onLeaveRoom,
}: GamePlayPageProps) {
  // 게임 상태
  const [turnTime, setTurnTime] = useState(90);
  const [missionProgress, setMissionProgress] = useState(30);
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentLocation, setCurrentLocation] = useState('카페테리아');
  const [moveCooldown, setMoveCooldown] = useState(0);
  const [lastMoveTime, setLastMoveTime] = useState(0);
  const [isVoting, setIsVoting] = useState(false);
  const [emergencyCount, setEmergencyCount] = useState(1); // 긴급회의 가능 횟수
  
  // UI 상태
  const [inputMessage, setInputMessage] = useState('');
  const [showMapModal, setShowMapModal] = useState(false);
  const [showMissionList, setShowMissionList] = useState(false);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showKillModal, setShowKillModal] = useState(false);
  const [showSabotageModal, setShowSabotageModal] = useState(false);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 더미 데이터 초기화
    initializeDummyData();
    
    // 타이머 시작
    const timer = setInterval(() => {
      setTurnTime(prev => {
        if (prev <= 0) {
          // 턴 종료시 자동 투표 시작
          if (!isVoting) {
            startVoting('timeout');
          }
          return 90;
        }
        return prev - 1;
      });
      
      // 이동 쿨다운 감소
      setMoveCooldown(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeDummyData = () => {
    // 더미 플레이어
    setPlayers([
      { id: '1', userId: 'user1', nickname: currentUser, role: playerRole, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-primary-500', currentLocation: '카페테리아' },
      { id: '2', userId: 'user2', nickname: '탐정', role: PlayerRole.CITIZEN, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-blue-500', currentLocation: '카페테리아' },
      { id: '3', userId: 'user3', nickname: '초보자', role: PlayerRole.CITIZEN, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-green-500', currentLocation: '의무실' },
      { id: '4', userId: 'user4', nickname: '프로', role: PlayerRole.IMPOSTOR, status: PlayerStatus.ALIVE, isReady: true, avatarColor: 'bg-red-500', currentLocation: '전기실' },
      { id: '5', userId: 'user5', nickname: '관찰자', role: PlayerRole.CITIZEN, status: PlayerStatus.DEAD, isReady: true, avatarColor: 'bg-gray-500', currentLocation: '보안실' },
    ]);

    // 더미 미션 - 각 장소에 특정 미션 타입 배치
    setMissions([
      { id: '1', title: '배선 수리', description: '끊어진 배선을 연결하세요', location: '전기실', status: MissionStatus.NOT_STARTED },
      { id: '2', title: '카드 스캔', description: '신분증을 스캔하세요', location: '카페테리아', status: MissionStatus.NOT_STARTED },
      { id: '3', title: '엔진 코드 입력', description: '엔진 시동 코드를 입력하세요', location: '상부 엔진', status: MissionStatus.NOT_STARTED },
      { id: '4', title: '의료 스캔', description: '생체 패턴을 스캔하세요', location: '의무실', status: MissionStatus.NOT_STARTED },
      { id: '5', title: '산소 밸브 조정', description: '산소 밸브를 올바른 순서로 조정하세요', location: 'O2', status: MissionStatus.NOT_STARTED },
      { id: '6', title: '보안 코드 확인', description: '보안 코드를 기억하고 입력하세요', location: '보안실', status: MissionStatus.NOT_STARTED },
    ]);

    // 더미 장소
    setLocations([
      { id: '1', name: '카페테리아', description: '중앙 집합 장소', players: [currentUser, '탐정'], missions: [] },
      { id: '2', name: '의무실', description: '의료 시설', players: ['초보자'], missions: [] },
      { id: '3', name: '전기실', description: '전력 공급 시설', players: ['프로'], missions: [] },
      { id: '4', name: '보안실', description: 'CCTV 모니터링', players: [], missions: [] },
      { id: '5', name: '상부 엔진', description: '우주선 추진 시설', players: [], missions: [] },
      { id: '6', name: 'O2', description: '산소 공급 시설', players: [], missions: [] },
    ]);

    // 더미 메시지
    setMessages([
      { id: '1', userId: 'system', nickname: 'System', content: '게임이 시작되었습니다!', type: 'game_event', timestamp: new Date() },
      { id: '2', userId: 'user2', nickname: '탐정', content: '모두 카페테리아로 모여요!', type: 'user', timestamp: new Date(), avatarColor: 'bg-blue-500' },
      { id: '3', userId: 'system', nickname: 'System', content: '관찰자님이 사망했습니다.', type: 'game_event', timestamp: new Date() },
    ]);
  };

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

  const handleMoveToLocation = (locationName: string) => {
    if (moveCooldown > 0) {
      const cooldownMessage: ChatMessage = {
        id: Date.now().toString(),
        userId: 'system',
        nickname: 'System',
        content: `이동 쿨타임이 ${moveCooldown}초 남았습니다.`,
        type: 'system',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, cooldownMessage]);
      return;
    }
    
    setCurrentLocation(locationName);
    setShowMapModal(false);
    setMoveCooldown(10); // 10초 쿨다운
    setLastMoveTime(Date.now());
    
    // 시스템 메시지 추가
    const moveMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'system',
      nickname: 'System',
      content: `${currentUser}님이 ${locationName}(으)로 이동했습니다.`,
      type: 'system',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, moveMessage]);
  };

  const handleDoMission = (mission: Mission) => {
    setSelectedMission(mission);
    setShowMissionModal(true);
    setShowMapModal(false);
  };

  const handleCompleteMission = () => {
    if (selectedMission) {
      // 미션 상태 업데이트
      setMissions(prev => prev.map(m => 
        m.id === selectedMission.id 
          ? { ...m, status: MissionStatus.COMPLETED }
          : m
      ));
      
      // 전체 진행도 업데이트
      setMissionProgress(prev => Math.min(100, prev + 20));
      
      // 성공 메시지
      const successMessage: ChatMessage = {
        id: Date.now().toString(),
        userId: 'system',
        nickname: 'System',
        content: `${currentUser}님이 '${selectedMission.title}' 미션을 완료했습니다!`,
        type: 'game_event',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, successMessage]);
      
      setShowMissionModal(false);
      setSelectedMission(null);
    }
  };

  const getMissionGame = (missionTitle: string) => {
    switch (missionTitle) {
      case '배선 수리':
        return <WireConnectGame onComplete={handleCompleteMission} />;
      case '카드 스캔':
        return <CardSwipeGame onComplete={handleCompleteMission} />;
      case '엔진 코드 입력':
        return <NumberPadGame onComplete={handleCompleteMission} />;
      case '의료 스캔':
        return <PatternMatchGame onComplete={handleCompleteMission} />;
      case '산소 밸브 조정':
        return <WireConnectGame onComplete={handleCompleteMission} />;
      case '보안 코드 확인':
        return <NumberPadGame onComplete={handleCompleteMission} />;
      default:
        return <CardSwipeGame onComplete={handleCompleteMission} />;
    }
  };

  const handleKill = (targetId: string) => {
    const target = players.find(p => p.id === targetId);
    if (target) {
      // 킬 시스템 메시지
      const killMessage: ChatMessage = {
        id: Date.now().toString(),
        userId: 'system',
        nickname: 'System',
        content: `${target.nickname}님이 사망했습니다!`,
        type: 'game_event',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, killMessage]);
      
      // 플레이어 상태 업데이트
      setPlayers(prev => prev.map(p => 
        p.id === targetId ? { ...p, status: PlayerStatus.DEAD } : p
      ));
    }
    setShowKillModal(false);
  };

  const handleSabotage = () => {
    const sabotageMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'system',
      nickname: 'System',
      content: '⚠️ 사보타주가 발생했습니다! 30초 안에 수리하세요!',
      type: 'game_event',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, sabotageMessage]);
    setShowSabotageModal(false);
  };

  const startVoting = (reason: 'emergency' | 'body' | 'timeout') => {
    setIsVoting(true);
    
    const reasonText = reason === 'emergency' 
      ? '긴급 회의가 소집되었습니다!' 
      : reason === 'body'
      ? '시체가 발견되었습니다!'
      : '시간이 초과되어 투표를 시작합니다!';
    
    const voteMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'system',
      nickname: 'System',
      content: `🚨 ${reasonText}`,
      type: 'game_event',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, voteMessage]);
  };

  const handleVote = (targetId: string | null) => {
    console.log('Voted for:', targetId);
    // TODO: Socket.IO로 투표 전송
  };

  const handleVotingEnd = () => {
    setIsVoting(false);
    setTurnTime(90); // 턴 타이머 리셋
  };

  const handleEmergencyMeeting = () => {
    if (emergencyCount > 0 && !isVoting) {
      setEmergencyCount(prev => prev - 1);
      startVoting('emergency');
    }
  };

  const getLocationColor = (location: Location) => {
    if (location.name === currentLocation) return 'bg-primary-500 text-white';
    if (location.players.length > 0) return 'bg-gray-200 dark:bg-gray-600';
    return 'bg-gray-100 dark:bg-gray-700';
  };

  const canMove = (locationName: string) => {
    return locationName !== currentLocation && moveCooldown === 0;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const fabActions = [
    { id: 'map', icon: <span className="text-2xl">🗺️</span>, label: '지도', onClick: () => setShowMapModal(true) },
    { id: 'mission', icon: <span className="text-2xl">📋</span>, label: '미션', onClick: () => setShowMissionList(true) },
    ...(playerRole === PlayerRole.IMPOSTOR ? [
      { id: 'kill', icon: <span className="text-2xl">🔪</span>, label: '킬', onClick: () => setShowKillModal(true) },
      { id: 'sabotage', icon: <span className="text-2xl">💣</span>, label: '사보타주', onClick: () => setShowSabotageModal(true) },
    ] : [
      { 
        id: 'emergency', 
        icon: <span className="text-2xl">🚨</span>, 
        label: `긴급회의 (${emergencyCount})`, 
        onClick: handleEmergencyMeeting,
        disabled: emergencyCount === 0 || isVoting 
      },
    ]),
  ];

  return (
    <AppShell
      roomCode={inviteCode}
      showRoomInfo
      showTimer
      timerValue={formatTime(turnTime)}
      showMissionProgress
      missionProgress={missionProgress}
      onBack={onLeaveRoom}
    >
      <div className="flex h-[calc(100vh-64px)] relative">
        {/* 메인 채팅 영역 */}
        <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
          {/* 현재 위치 표시 */}
          <div className="px-4 py-2 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">현재 위치:</span>
                <span className="font-medium text-primary-600 dark:text-primary-400">{currentLocation}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  playerRole === PlayerRole.IMPOSTOR 
                    ? 'bg-impostor-100 text-impostor-700 dark:bg-impostor-900 dark:text-impostor-300'
                    : 'bg-citizen-100 text-citizen-700 dark:bg-citizen-900 dark:text-citizen-300'
                }`}>
                  {playerRole === PlayerRole.IMPOSTOR ? '임포스터' : '시민'}
                </span>
              </div>
            </div>
          </div>

          {/* 채팅 메시지 영역 */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.userId === 'current' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.type === 'user' ? (
                    <AvatarBubble
                      nickname={message.nickname}
                      avatarColor={message.avatarColor || 'bg-gray-500'}
                      message={message.content}
                      isAlive={players.find(p => p.nickname === message.nickname)?.status === PlayerStatus.ALIVE}
                      align={message.userId === 'current' ? 'right' : 'left'}
                    />
                  ) : (
                    <div className="max-w-[70%]">
                      <div className={`px-3 py-2 rounded-lg ${
                        message.type === 'game_event'
                          ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 font-medium'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 italic text-sm'
                      }`}>
                        {message.content}
                      </div>
                    </div>
                  )}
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
                전송
              </Button>
            </div>
          </div>
        </div>

        {/* FAB */}
        {!isVoting && (
          <FAB
            actions={fabActions}
            position="bottom-right"
            expandable={true}
          />
        )}
      </div>

      {/* 투표 패널 */}
      <VotingPanel
        isOpen={isVoting}
        players={players.map(p => ({
          ...p,
          userId: p.nickname === currentUser ? 'current' : p.userId
        }))}
        currentUserId="current"
        onVote={handleVote}
        onClose={handleVotingEnd}
        onSendMessage={handleSendMessage}
        messages={messages.filter(m => m.type === 'user')}
      />

      {/* 지도 모달 */}
      <Modal
        isOpen={showMapModal}
        onClose={() => setShowMapModal(false)}
        title="우주선 지도"
        size="lg"
      >
        <div className="space-y-4">
          {/* 턴 타이머와 이동 쿨다운 */}
          <div className="flex justify-between items-center">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">남은 시간: </span>
              <span className="text-sm font-mono font-bold text-primary-600 dark:text-primary-400">
                {formatTime(turnTime)}
              </span>
            </div>
            {moveCooldown > 0 && (
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">이동 쿨타임: </span>
                <span className="text-sm font-mono font-bold text-yellow-600 dark:text-yellow-400">
                  {moveCooldown}초
                </span>
              </div>
            )}
          </div>

          {/* 지도 그리드 */}
          <div className="grid grid-cols-3 gap-3">
            {locations.map((location) => (
              <button
                key={location.id}
                onClick={() => handleMoveToLocation(location.name)}
                disabled={!canMove(location.name)}
                className={`p-4 rounded-lg border-2 transition-all ${getLocationColor(location)} ${
                  location.name === currentLocation 
                    ? 'border-primary-500 shadow-lg' 
                    : moveCooldown > 0
                    ? 'border-gray-300 dark:border-gray-600 opacity-50 cursor-not-allowed'
                    : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
                }`}
              >
                <h4 className={`font-semibold mb-1 ${
                  location.name === currentLocation ? 'text-white' : 'text-gray-900 dark:text-white'
                }`}>
                  {location.name}
                </h4>
                {location.players.length > 0 && (
                  <div className="flex -space-x-2 justify-center mt-2">
                    {location.players.slice(0, 3).map((player, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 rounded-full bg-gray-400 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs text-white"
                        title={player}
                      >
                        {player[0]}
                      </div>
                    ))}
                    {location.players.length > 3 && (
                      <div className="w-6 h-6 rounded-full bg-gray-500 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs text-white">
                        +{location.players.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* 해당 위치의 미션 */}
          {currentLocation && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                이 위치의 미션
              </h4>
              <div className="space-y-2">
                {missions
                  .filter(m => m.location === currentLocation && m.status !== MissionStatus.COMPLETED)
                  .map(mission => (
                    <div
                      key={mission.id}
                      className="flex items-center justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{mission.title}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{mission.description}</p>
                      </div>
                      {playerRole === PlayerRole.CITIZEN && (
                        <Button
                          size="sm"
                          onClick={() => handleDoMission(mission)}
                        >
                          수행
                        </Button>
                      )}
                    </div>
                  ))}
                {missions.filter(m => m.location === currentLocation && m.status !== MissionStatus.COMPLETED).length === 0 && (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-2">
                    {missions.some(m => m.location === currentLocation && m.status === MissionStatus.COMPLETED)
                      ? '이 위치의 모든 미션을 완료했습니다!'
                      : '이 위치에는 미션이 없습니다.'}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* 미션 리스트 시트 */}
      <Sheet
        isOpen={showMissionList}
        onClose={() => setShowMissionList(false)}
        title="미션 목록"
      >
        <div className="space-y-3">
          {missions.map((mission) => (
            <div
              key={mission.id}
              className={`p-3 rounded-lg border ${
                mission.status === MissionStatus.COMPLETED
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700'
                  : mission.status === MissionStatus.IN_PROGRESS
                  ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700'
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">{mission.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    위치: {mission.location}
                  </p>
                  {mission.status === MissionStatus.IN_PROGRESS && mission.progress && (
                    <div className="mt-2">
                      <Progress value={mission.progress} max={mission.maxProgress || 100} />
                    </div>
                  )}
                </div>
                <div className="flex items-center">
                  {mission.status === MissionStatus.COMPLETED && (
                    <span className="text-green-500">✓</span>
                  )}
                  {mission.status === MissionStatus.IN_PROGRESS && (
                    <span className="text-yellow-500">⏳</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">전체 진행도</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {missions.filter(m => m.status === MissionStatus.COMPLETED).length}/{missions.length}
            </span>
          </div>
          <Progress value={missionProgress} className="mt-2" />
        </div>
      </Sheet>

      {/* 미션 수행 모달 */}
      <Modal
        isOpen={showMissionModal}
        onClose={() => setShowMissionModal(false)}
        title={selectedMission?.title || '미션'}
        size="lg"
      >
        {selectedMission && getMissionGame(selectedMission.title)}
      </Modal>

      {/* 킬 모달 (임포스터 전용) */}
      {playerRole === PlayerRole.IMPOSTOR && (
        <Modal
          isOpen={showKillModal}
          onClose={() => setShowKillModal(false)}
          title="킬 대상 선택"
        >
          <div className="space-y-3">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              같은 위치에 있는 플레이어만 선택할 수 있습니다.
            </p>
            {players
              .filter(p => 
                p.currentLocation === currentLocation && 
                p.status === PlayerStatus.ALIVE && 
                p.nickname !== currentUser &&
                p.role !== PlayerRole.IMPOSTOR
              )
              .map(player => (
                <button
                  key={player.id}
                  onClick={() => handleKill(player.id)}
                  className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full ${player.avatarColor} flex items-center justify-center text-white font-semibold`}>
                      {player.nickname[0]}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {player.nickname}
                    </span>
                  </div>
                  <span className="text-impostor-600 dark:text-impostor-400">
                    🔪
                  </span>
                </button>
              ))}
            {players.filter(p => 
              p.currentLocation === currentLocation && 
              p.status === PlayerStatus.ALIVE && 
              p.nickname !== currentUser &&
              p.role !== PlayerRole.IMPOSTOR
            ).length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                이 위치에 다른 플레이어가 없습니다.
              </p>
            )}
          </div>
        </Modal>
      )}

      {/* 사보타주 모달 (임포스터 전용) */}
      {playerRole === PlayerRole.IMPOSTOR && (
        <Modal
          isOpen={showSabotageModal}
          onClose={() => setShowSabotageModal(false)}
          title="사보타주"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              사보타주를 발동하면 모든 시민이 30초 안에 수리해야 합니다.
            </p>
            <div className="space-y-2">
              <button
                onClick={handleSabotage}
                className="w-full p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="font-medium text-red-700 dark:text-red-300">산소 고갈</h4>
                    <p className="text-sm text-red-600 dark:text-red-400">O2에서 수리 필요</p>
                  </div>
                  <span className="text-2xl">💨</span>
                </div>
              </button>
              <button
                onClick={handleSabotage}
                className="w-full p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="font-medium text-red-700 dark:text-red-300">원자로 멜트다운</h4>
                    <p className="text-sm text-red-600 dark:text-red-400">원자로에서 수리 필요</p>
                  </div>
                  <span className="text-2xl">☢️</span>
                </div>
              </button>
              <button
                onClick={handleSabotage}
                className="w-full p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="font-medium text-red-700 dark:text-red-300">정전</h4>
                    <p className="text-sm text-red-600 dark:text-red-400">전기실에서 수리 필요</p>
                  </div>
                  <span className="text-2xl">⚡</span>
                </div>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
}