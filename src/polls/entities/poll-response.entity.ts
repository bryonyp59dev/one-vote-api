import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Poll } from './poll.entity';
import { PollOption } from './poll-option.entity';

@Entity('poll_responses')
@Unique(['poll', 'userId'])
export class PollResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Poll, (poll) => poll.responses, {
    onDelete: 'CASCADE',
  })
  poll: Poll;

  @ManyToOne(() => PollOption, (option) => option.responses, {
    onDelete: 'CASCADE',
  })
  selectedOption: PollOption;

  @Column('uuid')
  userId: string;

  static create(poll: Poll, selectedOption: PollOption, userId: string) {
    const pollResponse = new PollResponse();
    pollResponse.poll = poll;
    pollResponse.selectedOption = selectedOption;
    pollResponse.userId = userId;
    return pollResponse;
  }
}
