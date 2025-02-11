import { Module } from '@nestjs/common';
import { AutomationService } from './automation.service';
import { AutomationController } from './automation.controller';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Automation } from './entities/automation.entity';
import { Activity } from '../common/entities/activity.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Automation, Activity]), AuthModule],
  controllers: [AutomationController],
  providers: [AutomationService],
})
export class AutomationModule {}
