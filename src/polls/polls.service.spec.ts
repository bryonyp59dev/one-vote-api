import { Test, TestingModule } from '@nestjs/testing';
import { PollsService } from './polls.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Poll } from './entities/poll.entity';
import { PollOption } from './entities/poll-option.entity';
import { PollResponse } from './entities/poll-response.entity';

describe('PollsService', () => {
  let service: PollsService;

  const mockPollRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const mockPollOptionRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const mockPollResponseRepository = {
    count: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PollsService,
        {
          provide: getRepositoryToken(Poll),
          useValue: mockPollRepository,
        },
        {
          provide: getRepositoryToken(PollOption),
          useValue: mockPollOptionRepository,
        },
        {
          provide: getRepositoryToken(PollResponse),
          useValue: mockPollResponseRepository,
        },
      ],
    }).compile();

    service = module.get<PollsService>(PollsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
