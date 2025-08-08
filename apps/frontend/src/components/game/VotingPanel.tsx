import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { GamePlayer, PlayerStatus, ChatMessage } from '../../types/game.types';

interface VotingPanelProps {
  isOpen: boolean;
  players: GamePlayer[];
  currentUserId: string;
  onVote: (targetId: string | null) => void;
  onClose: () => void;
  onSendMessage?: (message: string) => void;
  messages?: ChatMessage[];
}

interface VoteResult {
  votedOutPlayer?: string;
  isTie: boolean;
  noVotes: boolean;
  votes: { [key: string]: string | null };
}

const DISCUSSION_TIME = 40; // 40초 토론
const VOTING_TIME = 20; // 20초 투표
const TOTAL_TIME = DISCUSSION_TIME + VOTING_TIME;

export function VotingPanel({ 
  isOpen, 
  players, 
  currentUserId,
  onVote, 
  onClose,
  onSendMessage,
  messages = []
}: VotingPanelProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_TIME);
  const [showResult, setShowResult] = useState(false);
  const [voteResult, setVoteResult] = useState<VoteResult | null>(null);
  const [othersVoted, setOthersVoted] = useState<Set<string>>(new Set());
  const [inputMessage, setInputMessage] = useState('');
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);

  const isDiscussionPhase = timeRemaining > VOTING_TIME;
  const canVote = !isDiscussionPhase && !hasVoted;

  useEffect(() => {
    if (isOpen) {
      setTimeRemaining(TOTAL_TIME);
      setHasVoted(false);
      setSelectedPlayer(null);
      setShowResult(false);
      setVoteResult(null);
      setOthersVoted(new Set());
      setLocalMessages([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && timeRemaining > 0 && !showResult) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
        
        // 토론 종료, 투표 시작 알림
        if (timeRemaining === VOTING_TIME + 1) {
          const voteStartMessage: ChatMessage = {
            id: Date.now().toString(),
            userId: 'system',
            nickname: 'System',
            content: '⚡ 투표가 시작되었습니다! 20초 안에 투표하세요.',
            type: 'game_event',
            timestamp: new Date(),
          };
          setLocalMessages(prev => [...prev, voteStartMessage]);
        }
      }, 1000);

      // 시간 초과시 자동 투표 처리
      if (timeRemaining === 1 && !hasVoted) {
        handleVoteSubmit();
      }

      return () => clearTimeout(timer);
    }
  }, [timeRemaining, isOpen, hasVoted, showResult]);

  // 더미 투표 시뮬레이션
  useEffect(() => {
    if (hasVoted && !showResult) {
      // 다른 플레이어들의 투표 시뮬레이션
      const simulateOthersVoting = () => {
        const otherPlayers = players.filter(p => 
          p.userId !== currentUserId && 
          p.status === PlayerStatus.ALIVE
        );
        
        const newVoted = new Set(othersVoted);
        if (otherPlayers.length > newVoted.size) {
          const notVoted = otherPlayers.filter(p => !newVoted.has(p.userId));
          if (notVoted.length > 0) {
            const randomPlayer = notVoted[Math.floor(Math.random() * notVoted.length)];
            newVoted.add(randomPlayer.userId);
            setOthersVoted(newVoted);
          }
        }

        // 모두 투표했으면 결과 표시
        if (newVoted.size === otherPlayers.length || timeRemaining === 0) {
          setTimeout(() => showVoteResult(), 1000);
        }
      };

      const timer = setTimeout(simulateOthersVoting, Math.random() * 2000 + 500);
      return () => clearTimeout(timer);
    }
  }, [hasVoted, othersVoted, players, currentUserId, showResult, timeRemaining]);

  const handlePlayerSelect = (playerId: string) => {
    if (canVote) {
      setSelectedPlayer(playerId === selectedPlayer ? null : playerId);
    }
  };

  const handleVoteSubmit = () => {
    if (hasVoted || isDiscussionPhase) return;
    
    setHasVoted(true);
    onVote(selectedPlayer);
  };

  const handleSkipVote = () => {
    if (hasVoted || isDiscussionPhase) return;
    
    setHasVoted(true);
    setSelectedPlayer(null);
    onVote(null);
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: currentUserId,
      nickname: players.find(p => p.userId === currentUserId)?.nickname || 'Unknown',
      content: inputMessage,
      type: 'user',
      timestamp: new Date(),
      avatarColor: players.find(p => p.userId === currentUserId)?.avatarColor,
    };

    setLocalMessages(prev => [...prev, newMessage]);
    if (onSendMessage) {
      onSendMessage(inputMessage);
    }
    setInputMessage('');
  };

  const showVoteResult = () => {
    // 더미 투표 결과 생성
    const votes: { [key: string]: string | null } = {};
    const alivePlayers = players.filter(p => p.status === PlayerStatus.ALIVE);
    
    // 현재 유저의 투표
    votes[currentUserId] = selectedPlayer;
    
    // 다른 플레이어들의 랜덤 투표
    alivePlayers.forEach(player => {
      if (player.userId !== currentUserId) {
        const targets = alivePlayers.filter(p => p.userId !== player.userId);
        votes[player.userId] = Math.random() > 0.2 
          ? targets[Math.floor(Math.random() * targets.length)].userId 
          : null;
      }
    });

    // 투표 집계
    const voteCount: { [key: string]: number } = {};
    Object.values(votes).forEach(vote => {
      if (vote) {
        voteCount[vote] = (voteCount[vote] || 0) + 1;
      }
    });

    // 가장 많은 표를 받은 플레이어 찾기
    const maxVotes = Math.max(...Object.values(voteCount), 0);
    const topVoted = Object.entries(voteCount).filter(([_, count]) => count === maxVotes);

    let result: VoteResult = {
      votes,
      isTie: topVoted.length > 1,
      noVotes: maxVotes === 0,
    };

    if (topVoted.length === 1 && maxVotes > 0) {
      result.votedOutPlayer = topVoted[0][0];
    }

    setVoteResult(result);
    setShowResult(true);
  };

  const getVoteCount = (playerId: string): number => {
    if (!voteResult) return 0;
    return Object.values(voteResult.votes).filter(v => v === playerId).length;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentPlayer = players.find(p => p.userId === currentUserId);
  const isAlive = currentPlayer?.status === PlayerStatus.ALIVE;

  return (
    <>
      {/* 투표 시작 배너 */}
      {isOpen && !showResult && (
        <div className={`fixed top-16 left-0 right-0 z-40 ${
          isDiscussionPhase ? 'bg-blue-600' : 'bg-impostor-600'
        } text-white py-3 px-4 shadow-lg animate-slide-down`}>
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{isDiscussionPhase ? '💬' : '🗳️'}</span>
              <div>
                <p className="font-bold">
                  {isDiscussionPhase ? '토론 시간' : '투표 시간'}
                </p>
                <p className="text-sm opacity-90">
                  {isDiscussionPhase 
                    ? '누가 임포스터인지 토론하세요' 
                    : '의심스러운 플레이어를 투표하세요'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-mono font-bold">{formatTime(timeRemaining)}</p>
              <p className="text-xs opacity-75">
                {isDiscussionPhase 
                  ? `투표까지 ${timeRemaining - VOTING_TIME}초` 
                  : `남은 시간 ${timeRemaining}초`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 메인 패널 */}
      {isOpen && !showResult && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4" style={{ marginTop: '100px' }}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full max-h-[70vh] flex">
            {/* 왼쪽: 채팅 영역 */}
            <div className="flex-1 flex flex-col border-r border-gray-200 dark:border-gray-700">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-bold text-gray-900 dark:text-white">토론</h3>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {[...messages, ...localMessages].map((msg) => (
                  <div key={msg.id} className={`flex ${msg.userId === currentUserId ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${msg.userId === currentUserId ? 'order-2' : ''}`}>
                      {msg.type === 'user' ? (
                        <div className="flex items-start space-x-2">
                          {msg.userId !== currentUserId && (
                            <div className={`w-8 h-8 rounded-full ${msg.avatarColor} flex items-center justify-center text-white text-xs`}>
                              {msg.nickname[0]}
                            </div>
                          )}
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                              {msg.nickname}
                            </p>
                            <div className={`px-3 py-2 rounded-lg ${
                              msg.userId === currentUserId
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                            }`}>
                              {msg.content}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className={`px-3 py-2 rounded-lg text-center ${
                          msg.type === 'game_event'
                            ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 italic'
                        }`}>
                          {msg.content}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {isAlive && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="메시지를 입력하세요..."
                      className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                    />
                    <Button size="sm" onClick={handleSendMessage}>
                      전송
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* 오른쪽: 투표 영역 */}
            <div className="w-80 flex flex-col">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-bold text-gray-900 dark:text-white">
                  플레이어 목록
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {isDiscussionPhase 
                    ? '토론 중...' 
                    : hasVoted 
                    ? '투표 완료' 
                    : '투표할 플레이어를 선택하세요'}
                </p>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-2">
                  {players
                    .filter(p => p.status === PlayerStatus.ALIVE)
                    .map(player => {
                      const isMe = player.userId === currentUserId;
                      const isSelected = selectedPlayer === player.userId;
                      const hasThisPlayerVoted = othersVoted.has(player.userId) || (isMe && hasVoted);
                      
                      return (
                        <button
                          key={player.userId}
                          onClick={() => !isMe && handlePlayerSelect(player.userId)}
                          disabled={!isAlive || !canVote || isMe}
                          className={`w-full p-3 rounded-lg border-2 transition-all flex items-center justify-between ${
                            isMe 
                              ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 cursor-not-allowed opacity-50'
                              : isSelected
                              ? 'border-impostor-500 bg-impostor-50 dark:bg-impostor-900/20'
                              : isDiscussionPhase || hasVoted
                              ? 'border-gray-300 dark:border-gray-600 cursor-not-allowed'
                              : 'border-gray-300 dark:border-gray-600 hover:border-impostor-400'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`w-8 h-8 rounded-full ${player.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>
                              {player.nickname[0].toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {player.nickname}
                              {isMe && ' (나)'}
                            </span>
                          </div>
                          {!isDiscussionPhase && hasThisPlayerVoted && (
                            <span className="text-xs text-green-600 dark:text-green-400">✓</span>
                          )}
                        </button>
                      );
                    })}
                </div>

                {/* 사망자 목록 */}
                {players.filter(p => p.status === PlayerStatus.DEAD).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">사망자</p>
                    <div className="space-y-1">
                      {players
                        .filter(p => p.status === PlayerStatus.DEAD)
                        .map(player => (
                          <div
                            key={player.userId}
                            className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-gray-700 rounded opacity-50"
                          >
                            <div className={`w-6 h-6 rounded-full ${player.avatarColor} flex items-center justify-center text-white text-xs`}>
                              {player.nickname[0]}
                            </div>
                            <span className="text-xs text-gray-600 dark:text-gray-400 line-through">
                              {player.nickname}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 투표 버튼 */}
              {isAlive && !isDiscussionPhase && !hasVoted && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSkipVote}
                  >
                    기권
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleVoteSubmit}
                    disabled={!selectedPlayer}
                  >
                    투표하기
                  </Button>
                </div>
              )}

              {/* 대기 중 표시 */}
              {!isDiscussionPhase && hasVoted && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      투표 진행 중... ({othersVoted.size + 1}/{players.filter(p => p.status === PlayerStatus.ALIVE).length})
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 투표 결과 모달 */}
      <Modal
        isOpen={showResult && voteResult !== null}
        onClose={() => {
          setShowResult(false);
          onClose();
        }}
        title="투표 결과"
        size="lg"
      >
        <div className="space-y-6">
          {/* 결과 요약 */}
          <div className="text-center py-6">
            {voteResult?.noVotes ? (
              <>
                <div className="text-6xl mb-4">🤷</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  아무도 추방되지 않았습니다
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  모든 플레이어가 투표를 기권했습니다
                </p>
              </>
            ) : voteResult?.isTie ? (
              <>
                <div className="text-6xl mb-4">🤝</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  동률!
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  투표가 동률이므로 아무도 추방되지 않았습니다
                </p>
              </>
            ) : voteResult?.votedOutPlayer ? (
              <>
                <div className="text-6xl mb-4">👋</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {players.find(p => p.userId === voteResult.votedOutPlayer)?.nickname}님이 추방되었습니다
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  가장 많은 표를 받았습니다
                </p>
              </>
            ) : null}
          </div>

          {/* 투표 상세 내역 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-white">투표 내역</h4>
            <div className="space-y-2">
              {players
                .filter(p => p.status === PlayerStatus.ALIVE)
                .map(player => {
                  const voteCount = getVoteCount(player.userId);
                  const isVotedOut = voteResult?.votedOutPlayer === player.userId;
                  
                  return (
                    <div
                      key={player.userId}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        isVotedOut
                          ? 'bg-impostor-50 dark:bg-impostor-900/20 border border-impostor-300 dark:border-impostor-700'
                          : 'bg-gray-50 dark:bg-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full ${player.avatarColor} flex items-center justify-center text-white font-semibold`}>
                          {player.nickname[0].toUpperCase()}
                        </div>
                        <span className={`font-medium ${
                          isVotedOut ? 'text-impostor-700 dark:text-impostor-300' : 'text-gray-900 dark:text-white'
                        }`}>
                          {player.nickname}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {voteCount}표
                        </span>
                        {voteCount > 0 && (
                          <div className="flex -space-x-2">
                            {Object.entries(voteResult?.votes || {})
                              .filter(([_, votedFor]) => votedFor === player.userId)
                              .slice(0, 3)
                              .map(([voterId]) => {
                                const voter = players.find(p => p.userId === voterId);
                                return voter ? (
                                  <div
                                    key={voterId}
                                    className={`w-6 h-6 rounded-full ${voter.avatarColor} border-2 border-white dark:border-gray-800 flex items-center justify-center text-white text-xs`}
                                    title={voter.nickname}
                                  >
                                    {voter.nickname[0]}
                                  </div>
                                ) : null;
                              })}
                            {voteCount > 3 && (
                              <div className="w-6 h-6 rounded-full bg-gray-400 border-2 border-white dark:border-gray-800 flex items-center justify-center text-white text-xs">
                                +{voteCount - 3}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={() => {
                setShowResult(false);
                onClose();
              }}
            >
              확인
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}