import { IsUUID } from 'class-validator';

export class EventRsvpDto {
  @IsUUID()
  eventId: string;
}