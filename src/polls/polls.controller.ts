import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { PollsService } from './polls.service';
import { CreatePollDto } from './dto/create-poll.dto';
import { CastVoteDto } from './dto/cast-vote.dto';
import { PollResultsDto } from './dto/poll-results.dto';
import { CreatePollResponseDto } from './dto/create-poll-response.dto';

@Controller('polls')
export class PollsController {
  constructor(private readonly pollsService: PollsService) {}

  @Post()
  create(@Body() createPollDto: CreatePollDto): Promise<CreatePollResponseDto> {
    return this.pollsService.create(createPollDto);
  }

  @Post(':id/cast-vote')
  castVote(@Param('id') id: string, @Body() voteRequest: CastVoteDto): Promise<void> {
    return this.pollsService.castVote(id, voteRequest);
  }

  @Get(':id/results')
  getResults(@Param('id') id: string): Promise<PollResultsDto> {
    return this.pollsService.getResults(id);
  }
}
