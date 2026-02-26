import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, eq } from "drizzle-orm";
import { DATABASE, Database } from "../database/database.module";
import { roomMembers, rooms } from "../database/schema";
import type { CreateRoomRequest, UpdateRoomRequest, Room } from "@meet-point/shared";

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

@Injectable()
export class RoomService {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(userId: string, dto: CreateRoomRequest): Promise<Room> {
    const inviteCode = generateInviteCode();

    const [room] = await this.db
      .insert(rooms)
      .values({
        name: dto.name,
        scheduledAt: new Date(dto.scheduledAt),
        location: dto.location ?? null,
        inviteCode,
        creatorId: userId,
      })
      .returning();

    await this.db.insert(roomMembers).values({ roomId: room.id, userId });

    return this.toResponse(room);
  }

  async findMyRooms(userId: string): Promise<Room[]> {
    const result = await this.db
      .select({ room: rooms })
      .from(roomMembers)
      .innerJoin(rooms, eq(roomMembers.roomId, rooms.id))
      .where(eq(roomMembers.userId, userId));

    return result.map((r) => this.toResponse(r.room));
  }

  async findOne(id: string, userId: string): Promise<Room> {
    const [room] = await this.db
      .select()
      .from(rooms)
      .where(eq(rooms.id, id))
      .limit(1);

    if (!room) throw new NotFoundException("방을 찾을 수 없습니다");

    const [member] = await this.db
      .select()
      .from(roomMembers)
      .where(and(eq(roomMembers.roomId, id), eq(roomMembers.userId, userId)))
      .limit(1);

    if (!member) throw new ForbiddenException("접근 권한이 없습니다");

    return this.toResponse(room);
  }

  async join(userId: string, inviteCode: string): Promise<Room> {
    const [room] = await this.db
      .select()
      .from(rooms)
      .where(eq(rooms.inviteCode, inviteCode.toUpperCase()))
      .limit(1);

    if (!room) throw new NotFoundException("유효하지 않은 초대 코드입니다");

    const [existing] = await this.db
      .select()
      .from(roomMembers)
      .where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, userId)))
      .limit(1);

    if (existing) throw new ConflictException("이미 참여 중인 방입니다");

    await this.db.insert(roomMembers).values({ roomId: room.id, userId });

    return this.toResponse(room);
  }

  async update(id: string, userId: string, dto: UpdateRoomRequest): Promise<Room> {
    await this.findOneOwned(id, userId);

    const [updated] = await this.db
      .update(rooms)
      .set({ name: dto.name, scheduledAt: new Date(dto.scheduledAt), updatedAt: new Date() })
      .where(eq(rooms.id, id))
      .returning();

    return this.toResponse(updated);
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.findOneOwned(id, userId);
    await this.db.delete(roomMembers).where(eq(roomMembers.roomId, id));
    await this.db.delete(rooms).where(eq(rooms.id, id));
  }

  private async findOneOwned(id: string, userId: string) {
    const [room] = await this.db
      .select()
      .from(rooms)
      .where(eq(rooms.id, id))
      .limit(1);

    if (!room) throw new NotFoundException("방을 찾을 수 없습니다");
    if (room.creatorId !== userId) throw new ForbiddenException("권한이 없습니다");

    return room;
  }

  private toResponse(room: typeof rooms.$inferSelect): Room {
    return {
      id: room.id,
      name: room.name,
      scheduledAt: room.scheduledAt.toISOString(),
      location: room.location ?? null,
      inviteCode: room.inviteCode,
      creatorId: room.creatorId,
      createdAt: room.createdAt.toISOString(),
    };
  }
}
