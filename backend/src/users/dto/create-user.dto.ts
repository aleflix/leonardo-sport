import { IsEmail, IsString, MinLength, IsOptional, IsArray, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  @IsEmail({}, { message: 'Inserisci un indirizzo email valido' })
  @IsNotEmpty({ message: 'L\'email è obbligatoria' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'La password è obbligatoria' })
  @MinLength(6, { message: 'La password deve contenere almeno 6 caratteri' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Il nome è obbligatorio' })
  firstName: string;

  @IsString()
  @IsNotEmpty({ message: 'Il cognome è obbligatorio' })
  lastName: string;

  @IsString()
  @IsNotEmpty({ message: 'La matricola è obbligatoria' })
  employeeId: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  sede?: string;

  @IsArray()
  @IsNumber({}, { each: true })
  @IsNotEmpty({ message: 'Seleziona almeno un sito di appartenenza' })
  siteIds: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  preferredCategoryIds?: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  managedCategoryIds?: number[];
}
