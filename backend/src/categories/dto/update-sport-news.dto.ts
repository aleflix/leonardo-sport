import { PartialType } from '@nestjs/mapped-types';
import { CreateSportNewsDto } from './create-sport-news.dto';

export class UpdateSportNewsDto extends PartialType(CreateSportNewsDto) {}
