import { IsString, IsNotEmpty, IsUUID, IsOptional } from 'class-validator';

export class CreateEventPhotoDto {
  @IsUUID()
  @IsNotEmpty()
  eventId: string;

  @IsString()
  @IsNotEmpty()
  imageUrl: string;

  @IsString()
  @IsOptional()
  description?: string;
}
