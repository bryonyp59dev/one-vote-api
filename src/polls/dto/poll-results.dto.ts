import { IsArray, IsNumber, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PollOptionResultDto {
  constructor(text: string, votes: number, percentage: string) {
    this.text = text;
    this.votes = votes;
    this.percentage = percentage;
  }

  @IsString()
  text: string;

  @IsNumber()
  votes: number;

  @IsString()
  percentage: string;
}

export class PollResultsDto {
  constructor(pollId: string, question: string, totalVotes: number, options: PollOptionResultDto[]) {
    this.pollId = pollId;
    this.question = question;
    this.totalVotes = totalVotes;
    this.options = options;
  }

  @IsUUID()
  pollId: string;

  @IsString()
  question: string;

  @IsNumber()
  totalVotes: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PollOptionResultDto)
  options: PollOptionResultDto[];
}
