import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PollOption } from '../entities/poll-option.entity';

@Injectable()
@ValidatorConstraint({ name: 'IsValidPollOption', async: true })
export class IsValidPollOptionConstraint
  implements ValidatorConstraintInterface
{
  constructor(
    @InjectRepository(PollOption)
    private readonly pollOptionsRepository: Repository<PollOption>,
  ) {}

  async validate(vote: string, { constraints: [pollId] }: any) {
    const option = await this.pollOptionsRepository.findOne({
      where: {
        poll: { id: pollId },
        text: vote,
      },
    });
    return !!option;
  }

  defaultMessage() {
    return 'Vote must be one of the poll options';
  }
}

export function IsValidPollOption(
  pollId: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [pollId],
      validator: IsValidPollOptionConstraint,
    });
  };
}
