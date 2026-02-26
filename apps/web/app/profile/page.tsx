"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, LogOut, Mail, User } from "lucide-react";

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
import { Button } from "@meet-point/ui";
import { api } from "../../lib/api";
import type { AuthResponse } from "@meet-point/shared";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthResponse["user"] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api<AuthResponse>("/auth/me")
      .then((data) => setUser(data.user))
      .finally(() => setIsLoading(false));
  }, []);

  const handleLogout = async () => {
    await api("/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* 헤더 */}
      <header className="flex items-center gap-sm px-lg py-md border-b border-border">
        <Link href="/" className="text-muted-foreground">
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-lg font-bold">프로필</h1>
      </header>

      <main className="flex-1 px-lg py-lg">
        {isLoading ? (
          <div className="flex flex-col gap-md">
            <div className="flex justify-center">
              <div className="size-20 rounded-full bg-muted animate-pulse" />
            </div>
            <div className="h-5 rounded bg-muted animate-pulse" />
            <div className="h-5 rounded bg-muted animate-pulse" />
          </div>
        ) : user ? (
          <div className="flex flex-col gap-lg">
            {/* 아바타 */}
            <div className="flex flex-col items-center gap-sm">
              <div className={`flex size-20 items-center justify-center rounded-full text-white ${getAvatarColor(user.id)}`}>
                <User className="size-9" />
              </div>
              <p className="text-lg font-semibold">{user.name}</p>
            </div>

            {/* 유저 정보 */}
            <div className="flex flex-col gap-sm rounded-xl border border-border overflow-hidden">
              <div className="flex items-center gap-md px-md py-sm border-b border-border">
                <User className="size-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">이름</p>
                  <p className="text-sm font-medium">{user.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-md px-md py-sm">
                <Mail className="size-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">이메일</p>
                  <p className="text-sm font-medium">{user.email}</p>
                </div>
              </div>
            </div>

            {/* 로그아웃 */}
            <Button
              variant="outline"
              className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
              onClick={handleLogout}
            >
              <LogOut className="size-4" />
              로그아웃
            </Button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
