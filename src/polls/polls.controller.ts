import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { PollsService } from './polls.service';
import { CreatePollDto } from './dto/create-poll.dto';
import { CastVoteDto } from './dto/cast-vote.dto';
import { PollResultsDto } from './dto/poll-results.dto';
import { CreatePollResponseDto } from './dto/create-poll-response.dto';

@Controller('poll')
export class PollsController {
  constructor(private readonly pollsService: PollsService) {}

  @Post()
  create(@Body() createPollDto: CreatePollDto): Promise<CreatePollResponseDto> {
    return this.pollsService.createPoll(createPollDto);
  }

  @Post(':pollUuid/cast-vote')
  castVote(@Param('pollUuid') pollId: string, @Body() voteRequest: CastVoteDto): Promise<void> {
    return this.pollsService.castVote(pollId, voteRequest);
  }

  @Get(':pollUuid/results')
  getResults(@Param('pollUuid') pollId: string): Promise<PollResultsDto> {
    return this.pollsService.getResults(pollId);
  }
}
