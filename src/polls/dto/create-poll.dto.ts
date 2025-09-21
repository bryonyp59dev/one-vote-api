import {
  IsNotEmpty,
  IsString,
  IsArray,
  ArrayMinSize,
  IsDate,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsFutureDate } from '../validators/is-future-date.validator';

export class CreatePollDto {
  @IsString({ message: 'Question must be a string' })
  @IsNotEmpty({ message: 'Question cannot be empty' })
  @MinLength(3, { message: 'Question must be at least 3 characters long' })
  question: string;

  @IsArray({ message: 'Options must be an array' })
  @ArrayMinSize(2, { message: 'At least 2 options are required' })
  @IsString({ each: true, message: 'Each option must be a string' })
  @IsNotEmpty({ each: true, message: 'Options cannot be empty' })
  options: string[];

  @IsDate({ message: 'Closing date must be a valid date' })
  @IsNotEmpty({ message: 'You must provide a closing date for your poll' })
  @IsFutureDate()
  @Type(() => Date)
  closingDate: Date;
}
