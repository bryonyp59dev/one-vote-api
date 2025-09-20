import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { PollOption } from './poll-option.entity';
import { PollResponse } from './poll-response.entity';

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
}
