import { IsString, IsDateString, IsNumber, IsOptional, IsUrl, Min } from 'class-validator';

export class CreateEventDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  dateTime: string;

  @IsString()
  location: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(1)
  maxParticipants: number;

  @IsString()
  @IsOptional()
  status?: string;

  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @IsNumber()
  categoryId: number;
}
