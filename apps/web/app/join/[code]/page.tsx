"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import type { Room } from "@meet-point/shared";

export default function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    api<Room>("/rooms/join", {
      method: "POST",
      body: JSON.stringify({ inviteCode: code }),
    })
      .then((room) => router.replace(`/rooms/${room.id}`))
      .catch((err) => {
        // 이미 참여 중인 경우 → 방 목록에서 해당 방 찾아서 이동
        if (err instanceof Error && err.message.includes("이미 참여")) {
          api<Room[]>("/rooms").then((rooms) => {
            const room = rooms.find((r) => r.inviteCode === code.toUpperCase());
            if (room) {
              router.replace(`/rooms/${room.id}`);
            } else {
              router.replace("/");
            }
          });
        } else {
          setError(err instanceof Error ? err.message : "참여에 실패했습니다");
        }
      });
  }, [code, router]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-md px-lg text-center">
        <p className="font-semibold text-destructive">{error}</p>
        <button
          onClick={() => router.replace("/")}
          className="text-sm text-primary underline"
        >
          홈으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-md">
      <div className="size-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      <p className="text-sm text-muted-foreground">약속방에 참여하는 중...</p>
    </div>
  );
}
