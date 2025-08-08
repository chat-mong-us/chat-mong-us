import { useState, useEffect } from 'react';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Room, RoomStatus } from '../types/game.types';
import { dummyRooms } from '../data/dummyData';

interface RoomListPageProps {
  currentUser: string;
  onJoinRoom: (roomId: string) => void;
  onLogout: () => void;
}

export function RoomListPage({ currentUser, onJoinRoom, onLogout }: RoomListPageProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomPassword, setRoomPassword] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 방 생성 폼 상태
  const [newRoomTitle, setNewRoomTitle] = useState('');
  const [newRoomMaxPlayers, setNewRoomMaxPlayers] = useState(10);
  const [newRoomIsPrivate, setNewRoomIsPrivate] = useState(false);
  const [newRoomPassword, setNewRoomPassword] = useState('');

  useEffect(() => {
    // 초기 데이터 로드
    loadRooms();
  }, []);

  useEffect(() => {
    // 검색 필터링
    const filtered = rooms.filter(room =>
      room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.hostNickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.inviteCode.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredRooms(filtered);
  }, [searchQuery, rooms]);

  const loadRooms = async () => {
    setIsRefreshing(true);
    // 실제로는 API 호출
    await new Promise(resolve => setTimeout(resolve, 500));
    setRooms(dummyRooms);
    setIsRefreshing(false);
  };

  const handleCreateRoom = () => {
    if (!newRoomTitle.trim()) return;

    const newRoom: Room = {
      id: Date.now().toString(),
      title: newRoomTitle,
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      maxPlayers: newRoomMaxPlayers,
      currentPlayers: 1,
      isPrivate: newRoomIsPrivate,
      status: RoomStatus.WAITING,
      hostNickname: currentUser,
      createdAt: new Date(),
    };

    // 실제로는 API 호출하여 방 생성
    console.log('Creating room:', newRoom);
    setShowCreateModal(false);
    resetCreateForm();
    onJoinRoom(newRoom.id);
  };

  const handleJoinRoom = (room: Room) => {
    if (room.isPrivate) {
      setSelectedRoom(room);
      setShowPasswordModal(true);
    } else {
      onJoinRoom(room.id);
    }
  };

  const handlePasswordSubmit = () => {
    // 실제로는 비밀번호 검증
    console.log('Joining private room with password:', roomPassword);
    setShowPasswordModal(false);
    if (selectedRoom) {
      onJoinRoom(selectedRoom.id);
    }
    setRoomPassword('');
  };

  const resetCreateForm = () => {
    setNewRoomTitle('');
    setNewRoomMaxPlayers(10);
    setNewRoomIsPrivate(false);
    setNewRoomPassword('');
  };

  const getStatusBadge = (status: RoomStatus) => {
    switch (status) {
      case RoomStatus.WAITING:
        return <span className="px-2 py-1 text-xs rounded-full bg-citizen-100 text-citizen-700 dark:bg-citizen-900 dark:text-citizen-300">대기중</span>;
      case RoomStatus.PLAYING:
        return <span className="px-2 py-1 text-xs rounded-full bg-impostor-100 text-impostor-700 dark:bg-impostor-900 dark:text-impostor-300">게임중</span>;
      case RoomStatus.FINISHED:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">종료</span>;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}시간 전`;
    return `${Math.floor(hours / 24)}일 전`;
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">게임방 목록</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              환영합니다, <span className="font-semibold text-primary-600 dark:text-primary-400">{currentUser}</span>님!
            </p>
          </div>
          <Button variant="ghost" onClick={onLogout}>
            로그아웃
          </Button>
        </div>

        {/* 검색 및 액션 바 */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="방 제목, 호스트, 초대 코드로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={loadRooms} loading={isRefreshing}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              새로고침
            </Button>
            <Button onClick={() => setShowCreateModal(true)}>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              방 만들기
            </Button>
          </div>
        </div>

        {/* 방 목록 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRooms.map((room) => (
            <Card key={room.id} variant="bordered" className="hover:shadow-lg transition-shadow">
              <div className="space-y-3">
                {/* 방 헤더 */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{room.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      호스트: {room.hostNickname}
                    </p>
                  </div>
                  {getStatusBadge(room.status)}
                </div>

                {/* 방 정보 */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <span className="text-gray-600 dark:text-gray-400">
                        {room.currentPlayers}/{room.maxPlayers}
                      </span>
                    </div>
                    {room.isPrivate && (
                      <div className="flex items-center space-x-1">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span className="text-gray-600 dark:text-gray-400">비공개</span>
                      </div>
                    )}
                  </div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">
                    {formatTime(room.createdAt)}
                  </span>
                </div>

                {/* 입장 버튼 */}
                <div className="flex items-center justify-end pt-3 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    size="sm"
                    variant={room.status === RoomStatus.PLAYING ? 'secondary' : 'primary'}
                    disabled={room.status === RoomStatus.FINISHED || room.currentPlayers >= room.maxPlayers}
                    onClick={() => handleJoinRoom(room)}
                  >
                    {room.status === RoomStatus.PLAYING ? '관전' : 
                     room.currentPlayers >= room.maxPlayers ? '만석' : '입장'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="text-center py-12">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery ? '검색 결과가 없습니다.' : '현재 생성된 방이 없습니다.'}
            </p>
            {!searchQuery && (
              <Button className="mt-4" onClick={() => setShowCreateModal(true)}>
                첫 번째 방 만들기
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 방 생성 모달 */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetCreateForm();
        }}
        title="새 게임방 만들기"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              방 제목
            </label>
            <input
              type="text"
              value={newRoomTitle}
              onChange={(e) => setNewRoomTitle(e.target.value)}
              placeholder="재밌는 방 제목을 입력하세요"
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
              maxLength={30}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              최대 인원 ({newRoomMaxPlayers}명)
            </label>
            <input
              type="range"
              min="4"
              max="10"
              value={newRoomMaxPlayers}
              onChange={(e) => setNewRoomMaxPlayers(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={newRoomIsPrivate}
                onChange={(e) => setNewRoomIsPrivate(e.target.checked)}
                className="rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">비공개 방</span>
            </label>

            {newRoomIsPrivate && (
              <input
                type="password"
                value={newRoomPassword}
                onChange={(e) => setNewRoomPassword(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
              />
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="secondary" onClick={() => {
              setShowCreateModal(false);
              resetCreateForm();
            }}>
              취소
            </Button>
            <Button onClick={handleCreateRoom} disabled={!newRoomTitle.trim()}>
              방 만들기
            </Button>
          </div>
        </div>
      </Modal>

      {/* 비밀번호 입력 모달 */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => {
          setShowPasswordModal(false);
          setRoomPassword('');
        }}
        title="비공개 방 입장"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            "{selectedRoom?.title}" 방에 입장하려면 비밀번호를 입력하세요.
          </p>
          <input
            type="password"
            value={roomPassword}
            onChange={(e) => setRoomPassword(e.target.value)}
            placeholder="비밀번호"
            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
            onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
            autoFocus
          />
          <div className="flex justify-end space-x-2">
            <Button variant="secondary" onClick={() => {
              setShowPasswordModal(false);
              setRoomPassword('');
            }}>
              취소
            </Button>
            <Button onClick={handlePasswordSubmit}>
              입장
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}