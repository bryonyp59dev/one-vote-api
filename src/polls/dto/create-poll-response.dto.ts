export class CreatePollResponseDto {
  pollId: string;

  constructor(id: string) {
    this.pollId = id;
  }
}
