import { Test, TestingModule } from '@nestjs/testing';
import { PollsController } from './polls.controller';
import { PollsService } from './polls.service';
import { CreatePollDto } from './dto/create-poll.dto';
import { CreatePollResponseDto } from './dto/create-poll-response.dto';
import { CastVoteDto } from './dto/cast-vote.dto';
import { PollResultsDto } from './dto/poll-results.dto';

describe('PollsController', () => {
  let controller: PollsController;

  const mockPollsService = {
    createPoll: jest.fn(),
    castVote: jest.fn(),
    getResults: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PollsController],
      providers: [
        {
          provide: PollsService,
          useValue: mockPollsService,
        },
      ],
    }).compile();

    controller = module.get<PollsController>(PollsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new poll', async () => {
      const createPollDto: CreatePollDto = {
        question: 'Test question?',
        options: ['Option 1', 'Option 2'],
        closingDate: new Date(),
      };
      const expectedResponse = new CreatePollResponseDto('test-uuid');

      mockPollsService.createPoll.mockResolvedValue(expectedResponse);

      const result = await controller.create(createPollDto);

      expect(result).toBe(expectedResponse);
      expect(mockPollsService.createPoll).toHaveBeenCalledWith(createPollDto);
    });
  });

  describe('castVote', () => {
    it('should cast a vote for a poll', async () => {
      const pollId = 'test-poll-id';
      const voteDto: CastVoteDto = {
        userId: 'test-user-id',
        vote: 'Option 1',
      };

      await controller.castVote(pollId, voteDto);

      expect(mockPollsService.castVote).toHaveBeenCalledWith(pollId, voteDto);
    });
  });

  describe('getResults', () => {
    it('should get poll results', async () => {
      const pollId = 'test-poll-id';
      const expectedResults: PollResultsDto = {
        pollId: pollId,
        question: 'Test question?',
        totalVotes: 1,
        options: [
          {
            text: 'Option 1',
            votes: 1,
            percentage: '100.0',
          },
        ],
      };

      mockPollsService.getResults.mockResolvedValue(expectedResults);

      const result = await controller.getResults(pollId);

      expect(result).toBe(expectedResults);
      expect(mockPollsService.getResults).toHaveBeenCalledWith(pollId);
    });
  });
});
