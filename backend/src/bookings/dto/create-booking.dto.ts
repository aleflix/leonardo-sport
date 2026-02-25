import { IsUUID, IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  eventId: string;

  @IsString()
  @IsOptional()
  paymentStatus?: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsOptional()
  stripePaymentIntentId?: string;

  @IsString()
  @IsOptional()
  guestFirstName?: string;

  @IsString()
  @IsOptional()
  guestLastName?: string;

  @IsOptional()
  customFieldAnswers?: Record<string, any>;
}
