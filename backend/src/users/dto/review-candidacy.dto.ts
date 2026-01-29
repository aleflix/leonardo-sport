import { IsString, IsEnum, IsOptional } from 'class-validator';

export class ReviewCandidacyDto {
  @IsEnum(['approved', 'rejected'])
  status: 'approved' | 'rejected';

  @IsString()
  @IsOptional()
  adminNotes?: string;
}
