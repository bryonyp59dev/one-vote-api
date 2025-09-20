import { IsUUID } from 'class-validator';

export class CreatePollResponseDto {
  constructor(id: string) {
    this.pollId = id;
  }

  @IsUUID(4, { message: 'Poll ID must be a valid UUID' })
  pollId: string;
}
