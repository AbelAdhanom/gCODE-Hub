import { IsString, IsEnum, IsOptional, MinLength, MaxLength, IsUUID } from 'class-validator';
import { NotificationChannel, NotificationStatus } from '@prisma/client';

export class CreateNotificationDto {
  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters long' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title: string;

  @IsString()
  @MinLength(5, { message: 'Message must be at least 5 characters long' })
  @MaxLength(2000, { message: 'Message must not exceed 2000 characters' })
  body: string;

  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsEnum(NotificationChannel, { message: 'Channel must be one of: in_app, email, sms' })
  @IsOptional()
  channel?: NotificationChannel;

  @IsEnum(NotificationStatus, { message: 'Status must be one of: unread, read' })
  @IsOptional()
  status?: NotificationStatus;

  @IsString()
  @IsOptional()
  relatedEntityType?: string;

  @IsString()
  @IsOptional()
  relatedEntityId?: string;
}
