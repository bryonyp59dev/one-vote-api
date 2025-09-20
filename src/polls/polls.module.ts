import { Module } from '@nestjs/common';
import { PollsService } from './polls.service';
import { PollsController } from './polls.controller';
import { Poll } from './entities/poll.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PollOption } from './entities/poll-option.entity';
import { PollResponse } from './entities/poll-response.entity';

@Module({
  controllers: [PollsController],
  providers: [PollsService],
  imports: [TypeOrmModule.forFeature([Poll, PollOption, PollResponse])],
})
export class PollsModule {}
