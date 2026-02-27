"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarDays, DoorOpen, Plus, User, X } from "lucide-react";
import { Button, Input } from "@meet-point/ui";
import { api } from "../lib/api";
import type { AuthResponse, Room } from "@meet-point/shared";

const AVATAR_COLORS = [
  "bg-rose-400",
  "bg-orange-400",
  "bg-amber-400",
  "bg-emerald-400",
  "bg-cyan-400",
  "bg-blue-400",
  "bg-violet-400",
  "bg-pink-400",
];

function getAvatarColor(id: string): string {
  const hash = [...id].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function formatScheduledAt(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [userId, setUserId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [fabOpen, setFabOpen] = useState(false);
  const [showJoinSheet, setShowJoinSheet] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([api<Room[]>("/rooms"), api<AuthResponse>("/auth/me")]).then(
      ([roomsData, meData]) => {
        setRooms(roomsData);
        setUserId(meData.user.id);
        setIsLoading(false);
      },
    );
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(e.target as Node)) {
        setFabOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError("");
    setIsJoining(true);
    try {
      const room = await api<Room>("/rooms/join", {
        method: "POST",
        body: JSON.stringify({ inviteCode }),
      });
      router.push(`/rooms/${room.id}`);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : "참여에 실패했습니다");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* 헤더 */}
      <header className="flex items-center justify-between px-lg py-md border-b border-border">
        <h1 className="text-lg font-bold">Meet Point</h1>
        <Link href="/profile">
          <div className={`flex size-9 items-center justify-center rounded-full text-white ${getAvatarColor(userId)}`}>
            <User className="size-5" />
          </div>
        </Link>
      </header>

      {/* 방 목록 */}
      <main className="flex-1 px-lg py-md pb-2xl">
        {isLoading ? (
          <div className="flex flex-col gap-sm">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-md py-2xl text-center">
            <div className="rounded-full bg-muted p-lg">
              <CalendarDays className="size-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">아직 약속방이 없어요</p>
              <p className="mt-xs text-sm text-muted-foreground">
                방을 만들거나 초대 코드로 참여해보세요
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-sm">
            {rooms.map((room) => (
              <Link key={room.id} href={`/rooms/${room.id}`}>
                <div className="rounded-xl border border-border bg-card p-md transition-colors hover:bg-accent">
                  <p className="font-semibold">{room.name}</p>
                  <div className="mt-sm flex items-center gap-xs text-sm text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    <span>{formatScheduledAt(room.scheduledAt)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <div ref={fabRef} className="fixed bottom-xl right-xl flex flex-col items-end gap-sm">
        {/* 서브 메뉴 */}
        <div
          className={`flex flex-col items-end gap-sm transition-all duration-200 ${
            fabOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          {/* 방 참여하기 */}
          <button
            onClick={() => { setFabOpen(false); setShowJoinSheet(true); }}
            className="flex items-center gap-sm rounded-full bg-card border border-border shadow-md pl-md pr-sm py-sm"
          >
            <span className="text-sm font-medium">방 참여하기</span>
            <div className="flex size-8 items-center justify-center rounded-full bg-secondary">
              <DoorOpen className="size-4 text-secondary-foreground" />
            </div>
          </button>

          {/* 방 만들기 */}
          <Link
            href="/rooms/new"
            className="flex items-center gap-sm rounded-full bg-card border border-border shadow-md pl-md pr-sm py-sm"
          >
            <span className="text-sm font-medium">방 만들기</span>
            <div className="flex size-8 items-center justify-center rounded-full bg-primary">
              <Plus className="size-4 text-primary-foreground" />
            </div>
          </Link>
        </div>

        {/* 메인 FAB 버튼 */}
        <button
          onClick={() => setFabOpen((prev) => !prev)}
          className="flex size-14 items-center justify-center rounded-full bg-primary shadow-lg text-primary-foreground transition-transform duration-200"
        >
          <Plus
            className={`size-6 transition-transform duration-200 ${fabOpen ? "rotate-45" : ""}`}
          />
        </button>
      </div>

      {/* FAB 외부 클릭 오버레이 */}
      {fabOpen && (
        <div
          className="fixed inset-0 z-[-1]"
          onClick={() => setFabOpen(false)}
        />
      )}

      {/* 방 참여하기 바텀시트 */}
      {showJoinSheet && (
        <div className="fixed inset-0 z-30 flex items-end">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setShowJoinSheet(false); setInviteCode(""); setJoinError(""); }}
          />
          <div className="relative w-full rounded-t-2xl bg-card px-lg pt-lg pb-2xl">
            <div className="mb-lg flex items-center justify-between">
              <p className="text-lg font-bold">방 참여하기</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => { setShowJoinSheet(false); setInviteCode(""); setJoinError(""); }}
              >
                <X className="size-5" />
              </Button>
            </div>

            <form onSubmit={handleJoin} className="flex flex-col gap-md">
              {joinError && (
                <p className="text-sm text-destructive">{joinError}</p>
              )}
              <Input
                placeholder="초대 코드 입력 (예: AB12CD)"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="text-center font-mono tracking-widest uppercase"
                maxLength={6}
                required
              />
              <Button type="submit" className="w-full" disabled={isJoining}>
                {isJoining ? "참여 중..." : "참여하기"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
