import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Poll } from './poll.entity';
import { PollResponse } from './poll-response.entity';

@Entity('poll_options')
export class PollOption {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  text: string;

  @ManyToOne(() => Poll, (poll) => poll.options, {
    onDelete: 'CASCADE',
  })
  poll: Poll;

  @OneToMany(() => PollResponse, (response) => response.selectedOption)
  responses: PollResponse[];

  @Column({ default: 0 })
  votesCount: number;

  static create(text: string) {
    const pollOption = new PollOption();
    pollOption.text = text;
    return pollOption;
  }
}
