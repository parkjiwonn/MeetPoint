"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button, Input, Label } from "@meet-point/ui";
import { api } from "../../../lib/api";
import type { CreateRoomRequest, Room } from "@meet-point/shared";

export default function NewRoomPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const scheduledAt = new Date(`${date}T${time}`).toISOString();
      const body: CreateRoomRequest = { name, scheduledAt };

      const room = await api<Room>("/rooms", {
        method: "POST",
        body: JSON.stringify(body),
      });

      router.push(`/rooms/${room.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "방 만들기에 실패했습니다");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* 헤더 */}
      <header className="flex items-center gap-sm px-lg py-md border-b border-border">
        <Link href="/" className="text-muted-foreground">
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-lg font-bold">약속방 만들기</h1>
      </header>

      <main className="flex-1 px-lg py-lg">
        <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
          {error && (
            <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* 모임 이름 */}
          <div className="flex flex-col gap-sm">
            <Label htmlFor="name">모임 이름</Label>
            <Input
              id="name"
              type="text"
              placeholder="예: 3월 회식, 주말 등산"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* 날짜 */}
          <div className="flex flex-col gap-sm">
            <Label htmlFor="date">날짜</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          {/* 시간 */}
          <div className="flex flex-col gap-sm">
            <Label htmlFor="time">시간</Label>
            <Input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="mt-sm w-full" disabled={isLoading}>
            {isLoading ? "만드는 중..." : "약속방 만들기"}
          </Button>
        </form>
      </main>
    </div>
  );
}
