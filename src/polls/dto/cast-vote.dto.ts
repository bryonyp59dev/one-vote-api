import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CastVoteDto {
  @IsString({ message: 'User ID must be a string' })
  @IsNotEmpty({ message: 'User ID cannot be empty' })
  @IsUUID(4, { message: 'User ID must be a valid UUID' })
  userId: string;

  @IsString({ message: 'Vote must be a string' })
  @IsNotEmpty({ message: 'Vote cannot be empty' })
  vote: string;
}
