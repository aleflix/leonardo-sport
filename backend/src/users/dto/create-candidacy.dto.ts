import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateCandidacyDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(20, { message: 'Motivation must be at least 20 characters long' })
  motivation: string;
}
