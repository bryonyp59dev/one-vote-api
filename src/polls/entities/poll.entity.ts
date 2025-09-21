import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { PollOption } from './poll-option.entity';
import { PollResponse } from './poll-response.entity';
import { CreatePollDto } from '../dto/create-poll.dto';

@Entity('polls')
export class Poll {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  question: string;

  @Column()
  closingDate: Date;

  @OneToMany(() => PollOption, (option) => option.poll, {
    cascade: true,
  })
  options: PollOption[];

  @OneToMany(() => PollResponse, (response) => response.poll)
  responses: PollResponse[];

  static create(createPollDto: CreatePollDto): Poll {
    const poll = new Poll();
    poll.question = createPollDto.question;
    poll.closingDate = createPollDto.closingDate;
    poll.options = createPollDto.options.map(optionText => PollOption.create(optionText));
    return poll;
  }
}
