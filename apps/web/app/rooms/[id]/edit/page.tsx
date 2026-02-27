"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button, Input, Label } from "@meet-point/ui";
import { api } from "../../../../lib/api";
import type { Room, UpdateRoomRequest } from "@meet-point/shared";

export default function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    api<Room>(`/rooms/${id}`)
      .then((room) => {
        const scheduled = new Date(room.scheduledAt);
        setName(room.name);
        setDate(scheduled.toLocaleDateString("sv")); // YYYY-MM-DD
        setTime(scheduled.toTimeString().slice(0, 5)); // HH:MM
      })
      .finally(() => setIsFetching(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const scheduledAt = new Date(`${date}T${time}`).toISOString();
      const body: UpdateRoomRequest = { name, scheduledAt };

      await api<Room>(`/rooms/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });

      router.push(`/rooms/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "수정에 실패했습니다");
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="flex items-center gap-sm px-lg py-md border-b border-border">
          <Link href={`/rooms/${id}`} className="text-muted-foreground">
            <ChevronLeft className="size-5" />
          </Link>
          <div className="h-6 w-32 rounded bg-muted animate-pulse" />
        </header>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* 헤더 */}
      <header className="flex items-center gap-sm px-lg py-md border-b border-border">
        <Link href={`/rooms/${id}`} className="text-muted-foreground">
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-lg font-bold">약속방 수정</h1>
      </header>

      <main className="flex-1 px-lg py-lg">
        <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
          {error && (
            <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-sm">
            <Label htmlFor="name">모임 이름</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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
            {isLoading ? "저장 중..." : "저장"}
          </Button>
        </form>
      </main>
    </div>
  );
}
