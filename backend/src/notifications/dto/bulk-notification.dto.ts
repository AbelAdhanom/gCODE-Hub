import { IsArray, IsString, IsEnum, IsOptional, MinLength, MaxLength, ArrayNotEmpty } from 'class-validator';
import { NotificationChannel } from '@prisma/client';

export class BulkNotificationDto {
  @IsArray()
  @ArrayNotEmpty({ message: 'User IDs array cannot be empty' })
  userIds: string[];

  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters long' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title: string;

  @IsString()
  @MinLength(5, { message: 'Message must be at least 5 characters long' })
  @MaxLength(2000, { message: 'Message must not exceed 2000 characters' })
  message: string;

  @IsEnum(NotificationChannel, { message: 'Channel must be one of: in_app, email, sms' })
  @IsOptional()
  channel?: NotificationChannel;
}
