import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePollDto } from './dto/create-poll.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Poll } from './entities/poll.entity';
import { Repository } from 'typeorm';
import { PollOption } from './entities/poll-option.entity';
import { CastVoteDto } from './dto/cast-vote.dto';
import { PollResponse } from './entities/poll-response.entity';
import { winstonLogger } from '../logger.service';
import { CreatePollResponseDto } from './dto/create-poll-response.dto';
import { PollResultsDto } from './dto/poll-results.dto';
import { IsolationLevel, Transactional } from 'typeorm-transactional';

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
  async createPoll(createPollRequest: CreatePollDto) {
    this.logger.info(`Creating new poll: ${JSON.stringify(createPollRequest)}`);
    const poll = Poll.create(createPollRequest);
    const savedPoll = await this.pollsRepository.save(poll);
    this.logger.info(`Poll ${poll.id} created successfully`);
    return new CreatePollResponseDto(savedPoll.id);
  }

  @Transactional({ isolationLevel: IsolationLevel.REPEATABLE_READ })
  async castVote(pollId: string, castVoteRequest: CastVoteDto) {
    this.logger.info('Attempting to cast vote:', {
      pollId: pollId,
      userId: castVoteRequest.userId,
      vote: castVoteRequest.vote,
    });

    const poll = await this.getPoll(pollId);
    await this.checkForExistingVote(poll, castVoteRequest.userId);
    const pollOption = await this.getPollOption(pollId, castVoteRequest.vote);

    const pollResponse = PollResponse.create(
      poll,
      pollOption,
      castVoteRequest.userId,
    );

    await this.pollResponsesRepository.save(pollResponse);
    this.logger.info('Vote recorded successfully', {
      pollId,
      userId: castVoteRequest.userId,
      optionId: pollOption.id,
    });

    pollOption.votesCount++;
    await this.pollOptionsRepository.save(pollOption);
    this.logger.info('Vote count updated', {
      pollId,
      optionId: pollOption.id,
      newCount: pollOption.votesCount,
    });
  }

  async getResults(pollId: string) {
    this.logger.info('Attempting to retrieve poll results', { pollId });

    const [poll, totalVotes] = await Promise.all([
      this.getPoll(pollId, { withOptions: true }),
      this.getTotalVotes(pollId),
    ]);

    const results = new PollResultsDto(poll, totalVotes);
    this.logger.info('Poll results retrieved successfully', {
      pollId,
      totalVotes,
      optionCount: results.options.length,
    });
    return results;
  }

  private async checkForExistingVote(poll: Poll, userId: string) {
    const existingVote = await this.pollResponsesRepository.findOne({
      where: {
        poll: poll,
        userId: userId,
      },
    });

    if (existingVote) {
      this.logger.warn(
        `Duplicate vote attempted by user ${userId} on poll ${poll.id}`,
      );
      throw new BadRequestException('User has already voted in this poll');
    }
  }

  private async getPoll(pollId: string, { withOptions = false } = {}) {
    const poll = await this.pollsRepository.findOne({
      where: { id: pollId },
      relations: {
        options: withOptions,
      },
    });
    if (!poll) {
      this.logger.warn(`Poll ${pollId} not found`);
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
      this.logger.warn(`Invalid poll option ${vote} for poll ${pollId}`);
      throw new BadRequestException('Invalid vote option');
    }
    return pollOption;
  }

  private async getTotalVotes(pollId: string) {
    return await this.pollResponsesRepository.count({
      where: { poll: { id: pollId } },
    });
  }
}
