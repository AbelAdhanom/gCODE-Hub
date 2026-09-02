import { PartialType } from '@nestjs/mapped-types';
import { CreateTrainingApplicationDto } from './create-training-application.dto';

export class UpdateTrainingApplicationDto extends PartialType(CreateTrainingApplicationDto) {}
