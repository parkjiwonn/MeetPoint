import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from "@nestjs/common";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { CreateRoomRequest, UpdateRoomRequest, JwtPayload, Room } from "@meet-point/shared";
import { RoomService } from "./room.service";

@Controller("rooms")
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  create(
    @Body() body: CreateRoomRequest,
    @CurrentUser() user: JwtPayload,
  ): Promise<Room> {
    return this.roomService.create(user.sub, body);
  }

  @Post("join")
  join(
    @Body() body: { inviteCode: string },
    @CurrentUser() user: JwtPayload,
  ): Promise<Room> {
    return this.roomService.join(user.sub, body.inviteCode);
  }

  @Get()
  findMyRooms(@CurrentUser() user: JwtPayload): Promise<Room[]> {
    return this.roomService.findMyRooms(user.sub);
  }

  @Get(":id")
  findOne(
    @Param("id") id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<Room> {
    return this.roomService.findOne(id, user.sub);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() body: UpdateRoomRequest,
    @CurrentUser() user: JwtPayload,
  ): Promise<Room> {
    return this.roomService.update(id, user.sub, body);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param("id") id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.roomService.remove(id, user.sub);
  }
}
