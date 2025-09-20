import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Poll } from './poll.entity';
import { PollOption } from './poll-option.entity';

//TODO: rename this to votes
@Entity('poll_responses')
@Unique(['poll', 'userId']) // Ensures one response per user per poll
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
}
