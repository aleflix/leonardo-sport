import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateEventUpdateDto {
  @IsUUID()
  @IsNotEmpty()
  eventId: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}
