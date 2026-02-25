import { IsString, IsDateString, IsNumber, IsOptional, IsUrl, Min, IsArray } from 'class-validator';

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

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  siteIds?: number[];

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(0)
  guestPrice: number;

  @IsNumber()
  @Min(1)
  maxParticipants: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  cancellationDeadlineDays?: number;

  @IsString()
  @IsOptional()
  status?: string;

  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @IsArray()
  @IsOptional()
  customFields?: {
    id: string;
    label: string;
    type: 'text' | 'select' | 'number' | 'date';
    options?: string[];
    required: boolean;
    guideUrl?: string;
  }[];

  @IsNumber()
  categoryId: number;
}
