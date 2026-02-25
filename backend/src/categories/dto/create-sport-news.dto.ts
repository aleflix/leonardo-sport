import { IsString, IsNotEmpty, IsOptional, IsInt } from 'class-validator';

export class CreateSportNewsDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsInt()
  @IsNotEmpty()
  categoryId: number;
}
