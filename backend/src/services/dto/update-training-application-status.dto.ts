import { IsString, IsUUID } from 'class-validator';

export class UpdateTrainingApplicationStatusDto {
  @IsUUID(4, { message: 'Application ID must be a valid UUID' })
  id: string;

  @IsString()
  status: string;
}
