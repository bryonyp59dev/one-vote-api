import { IsArray, IsNumber, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Poll } from '../entities/poll.entity';

export class PollResultsDto {
  @IsUUID()
  pollId: string;

  @IsString()
  question: string;

  @IsNumber()
  totalVotes: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PollResultOptionsDto)
  options: PollResultOptionsDto[];

  constructor(poll: Poll, totalVotes: number) {
    this.pollId = poll.id;
    this.question = poll.question;
    this.totalVotes = totalVotes;
    this.options = poll.options.map(
      (option) =>
        new PollResultOptionsDto(
          option.text,
          option.votesCount,
          totalVotes,
        ),
    );
  }
}

export class PollResultOptionsDto {
  @IsString()
  text: string;

  @IsNumber()
  votes: number;

  @IsString()
  percentage: string;

  constructor(text: string, votes: number, totalVotes: number) {
    this.text = text;
    this.votes = votes;
    this.percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : '0.0';
  }
}
