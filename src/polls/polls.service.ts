import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePollDto } from './dto/create-poll.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Poll } from './entities/poll.entity';
import { Repository } from 'typeorm';
import { PollOption } from './entities/poll-option.entity';
import { CastVoteDto } from './dto/cast-vote.dto';
import { PollResponse } from './entities/poll-response.entity';
import { winstonLogger } from '../logger.service';
import { CreatePollResponseDto } from './dto/create-poll-response.dto';
import { PollOptionResultDto, PollResultsDto } from './dto/poll-results.dto';
import { Transactional } from 'typeorm-transactional';

@Injectable()
export class PollsService {
  logger = winstonLogger.child({ label: 'pollsService' });
  constructor(
    @InjectRepository(Poll)
    private readonly pollsRepository: Repository<Poll>,
    @InjectRepository(PollOption)
    private readonly pollOptionsRepository: Repository<PollOption>,
    @InjectRepository(PollResponse)
    private readonly pollResponsesRepository: Repository<PollResponse>,
  ) {}

  @Transactional()
  async create(createPollRequest: CreatePollDto) {
    const poll = this.createPoll(createPollRequest);
    const savedPoll = await this.pollsRepository.save(poll);
    this.logger.info(`Poll ${poll.id} saved successfully`);
    return new CreatePollResponseDto(savedPoll.id);
  }

  @Transactional()
  async castVote(id: string, castVoteRequest: CastVoteDto) {
    const poll = await this.getPoll(id, { shouldLock: true });
    this.logger.info(`Successfully retrieved poll ${poll.id}`);

    const pollOption = await this.getPollOption(id, castVoteRequest.vote);
    this.logger.info(`Successfully retrieved poll option ${pollOption.id}`);

    const pollResponse = this.createPollResponse(
      castVoteRequest,
      poll,
      pollOption,
    );

    await this.pollResponsesRepository.save(pollResponse);
    this.logger.info(`Poll Response ${pollResponse.id} saved successfully`);

    pollOption.votesCount++;
    await this.pollOptionsRepository.save(pollOption);
    this.logger.info(`Poll Option ${pollOption.id} saved successfully`);
  }

  async getResults(pollId: string) {
    const [poll, totalVotes] = await Promise.all([
      this.getPoll(pollId, { withOptions: true }),
      this.getTotalVotes(pollId),
    ]);
    this.logger.info(
      `Poll retrieved with this many options ${poll.options.length}`,
    );

    return this.createPollResult(poll, totalVotes);
  }

  private createPoll(createPollRequest: CreatePollDto) {
    const poll = new Poll();
    poll.question = createPollRequest.question;
    poll.closingDate = createPollRequest.closingDate;
    poll.options = createPollRequest.options.map((newOption) => {
      const option = new PollOption();
      option.text = newOption;
      return option;
    });
    return poll;
  }

  private async getPoll(
    pollId: string,
    { withOptions = false, shouldLock = false } = {},
  ) {
    const poll = await this.pollsRepository.findOne({
      where: { id: pollId },
      relations: {
        options: withOptions,
      },
      ...(shouldLock && { lock: { mode: 'pessimistic_write' } }),
    });
    if (!poll) {
      throw new NotFoundException(`Poll ${pollId} not found.`);
    }
    return poll;
  }

  private async getPollOption(pollId: string, vote: string) {
    const pollOption = await this.pollOptionsRepository.findOne({
      where: {
        poll: { id: pollId },
        text: vote,
      },
    });

    if (!pollOption) {
      throw new NotFoundException(
        `Poll option "${vote}" not found in poll ${pollId}`,
      );
    }

    return pollOption;
  }

  private async getTotalVotes(pollId: string) {
    return await this.pollResponsesRepository.count({
      where: { poll: { id: pollId } },
    });
  }

  private createPollResponse(
    vote: CastVoteDto,
    poll: Poll,
    option: PollOption,
  ) {
    const pollResponse = new PollResponse();
    pollResponse.userId = vote.userId;
    pollResponse.poll = poll;
    pollResponse.selectedOption = option;
    return pollResponse;
  }

  private createPollResult(poll: Poll, totalVotes: number) {
    const pollOptionResults: PollOptionResultDto[] = poll.options.map(
      (option) =>
        new PollOptionResultDto(
          option.text,
          option.votesCount,
          this.calculateVotePercentage(totalVotes, option.votesCount),
        ),
    );
    return new PollResultsDto(
      poll.id,
      poll.question,
      totalVotes,
      pollOptionResults,
    );
  }

  private calculateVotePercentage(totalVotes: number, optionVotes: number) {
    return totalVotes > 0
      ? ((optionVotes / totalVotes) * 100).toFixed(1)
      : '0.0';
  }
}
