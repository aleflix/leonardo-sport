import { IsString, IsNotEmpty, MinLength, IsInt } from 'class-validator';

export class CreateCandidacyDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20, { message: 'La motivazione deve essere di almeno 20 caratteri' })
  motivation: string;

  @IsInt()
  @IsNotEmpty()
  categoryId: number;
}
