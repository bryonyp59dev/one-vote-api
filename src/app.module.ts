import { Module } from '@nestjs/common';
import { PollsModule } from './polls/polls.module';
import { ConfigModule } from '@nestjs/config';
const envModule = ConfigModule.forRoot({
  isGlobal: true,
});
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [envModule,
    PollsModule,
    TypeOrmModule.forRoot(databaseConfig),
  ],
})
export class AppModule {}
