export interface Room {
  id: string;
  name: string;
  scheduledAt: string;
  location: string | null;
  inviteCode: string;
  creatorId: string;
  createdAt: string;
}

export interface CreateRoomRequest {
  name: string;
  scheduledAt: string;
  location?: string;
}

export interface UpdateRoomRequest {
  name: string;
  scheduledAt: string;
}
