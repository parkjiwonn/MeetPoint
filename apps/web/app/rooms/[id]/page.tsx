"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, Copy, Link2, MoreVertical } from "lucide-react";
import { Button } from "@meet-point/ui";
import { api } from "../../../lib/api";
import type { AuthResponse, Room } from "@meet-point/shared";

function formatScheduledAt(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      api<Room>(`/rooms/${id}`),
      api<AuthResponse>("/auth/me"),
    ])
      .then(([roomData, meData]) => {
        setRoom(roomData);
        setCurrentUserId(meData.user.id);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard.writeText(room.inviteCode);
    setCopied("code");
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyLink = () => {
    if (!room) return;
    navigator.clipboard.writeText(`${window.location.origin}/join/${room.inviteCode}`);
    setCopied("link");
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDelete = async () => {
    await api(`/rooms/${id}`, { method: "DELETE" });
    router.push("/");
  };

  const isCreator = room && currentUserId === room.creatorId;

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="flex items-center gap-sm px-lg py-md border-b border-border">
          <Link href="/" className="text-muted-foreground">
            <ChevronLeft className="size-5" />
          </Link>
          <div className="h-6 w-32 rounded bg-muted animate-pulse" />
        </header>
        <main className="flex-1 px-lg py-lg">
          <div className="flex flex-col gap-sm">
            <div className="h-20 rounded-xl bg-muted animate-pulse" />
            <div className="h-40 rounded-xl bg-muted animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-md">
        <p className="text-muted-foreground">방을 찾을 수 없습니다</p>
        <Link href="/" className="text-sm text-primary underline">
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* 헤더 */}
      <header className="flex items-center gap-sm px-lg py-md border-b border-border">
        <Link href="/" className="text-muted-foreground">
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="flex-1 text-lg font-bold truncate">{room.name}</h1>

        {/* ⋮ 메뉴 (방장만 표시) */}
        {isCreator && (
          <div className="relative" ref={menuRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <MoreVertical className="size-5" />
            </Button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-10 mt-xs w-32 rounded-xl border border-border bg-card shadow-lg overflow-hidden">
                <Link
                  href={`/rooms/${id}/edit`}
                  className="block px-md py-sm text-sm hover:bg-accent"
                  onClick={() => setMenuOpen(false)}
                >
                  수정
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full justify-start px-md py-sm text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  삭제
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        {/* 약속 정보 */}
        <div className="px-lg py-md border-b border-border">
          <div className="flex items-center gap-xs text-sm">
            <CalendarDays className="size-4 text-muted-foreground shrink-0" />
            <span>{formatScheduledAt(room.scheduledAt)}</span>
          </div>

          {/* 초대 */}
          <div className="mt-md flex flex-col gap-xs">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-xs rounded-lg border border-border bg-muted px-md py-sm text-sm w-full justify-between"
            >
              <span className="text-muted-foreground">초대 코드</span>
              <div className="flex items-center gap-xs">
                <span className="font-mono font-semibold tracking-widest">
                  {room.inviteCode}
                </span>
                <Copy className="size-3.5 text-muted-foreground" />
              </div>
            </button>
            {copied === "code" && (
              <p className="text-xs text-primary text-right">코드가 복사되었습니다</p>
            )}

            <button
              onClick={handleCopyLink}
              className="flex items-center gap-xs rounded-lg border border-border bg-muted px-md py-sm text-sm w-full justify-between"
            >
              <span className="text-muted-foreground">초대 링크</span>
              <Link2 className="size-3.5 text-muted-foreground" />
            </button>
            {copied === "link" && (
              <p className="text-xs text-primary text-right">링크가 복사되었습니다</p>
            )}
          </div>
        </div>

        {/* 채팅 영역 (2단계에서 구현) */}
        <div className="flex flex-1 flex-col items-center justify-center gap-sm text-center px-lg">
          <p className="text-muted-foreground text-sm">채팅 기능 준비 중...</p>
        </div>
      </main>

      {/* 삭제 확인 모달 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 px-lg">
          <div className="w-full rounded-2xl bg-card p-lg">
            <p className="font-semibold">약속방을 삭제할까요?</p>
            <p className="mt-xs text-sm text-muted-foreground">
              삭제하면 되돌릴 수 없어요
            </p>
            <div className="mt-lg flex gap-sm">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
              >
                취소
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
              >
                삭제
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
