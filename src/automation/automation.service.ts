import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Automation } from './entities/automation.entity';
import { CreateAutomationDto } from './dto/create-automation.dto';
import { UpdateAutomationDto } from './dto/update-automation.dto';
import { Activity } from '../common/entities/activity.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(
    @InjectRepository(Automation)
    private readonly automationRepository: Repository<Automation>,

    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
  ) {}

  async create(createAutomationDto: CreateAutomationDto): Promise<Automation> {
    try {
      this.logger.log('Creating a new automation', 'AutomationService');

      const activity = await this.activityRepository.findOne({
        where: { id: createAutomationDto.activity_id },
      });
      if (!activity) {
        throw new NotFoundException(
          `Activity with ID ${createAutomationDto.activity_id} not found`,
        );
      }

      const automation = this.automationRepository.create({
        action_type: createAutomationDto.action_type,
        parameters: createAutomationDto.parameters,
        frequency: createAutomationDto.frequency,
        activity,
        uuid: uuidv4(),
      });

      const savedAutomation = await this.automationRepository.save(automation);

      this.logger.log(
        `Automation created successfully: ${savedAutomation.id}`,
        'AutomationService',
      );

      return savedAutomation;
    } catch (error) {
      this.logger.error(
        `Error in create(): ${error.message}`,
        error.stack,
        'AutomationService',
      );
      throw error;
    }
  }

  async findAll({ page = 1, limit = 10 }): Promise<{
    data: Automation[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      this.logger.log(
        `Fetching automations - Page: ${page}, Limit: ${limit}`,
        'AutomationService',
      );

      const [data, total] = await this.automationRepository.findAndCount({
        take: limit,
        skip: (page - 1) * limit,
        relations: ['activity'],
      });

      this.logger.log(
        `Automations retrieved: ${total} records found`,
        'AutomationService',
      );

      return { data, total, page, limit };
    } catch (error) {
      this.logger.error(
        `Error in findAll(): ${error.message}`,
        error.stack,
        'AutomationService',
      );
      throw error;
    }
  }

  async findOne(id: number): Promise<Automation> {
    try {
      this.logger.log(
        `Fetching automation with ID: ${id}`,
        'AutomationService',
      );

      const automation = await this.automationRepository.findOne({
        where: { id },
        relations: ['activity'],
      });

      if (!automation) {
        this.logger.warn(
          `Automation with ID ${id} not found`,
          'AutomationService',
        );
        throw new NotFoundException(`Automation with ID ${id} not found`);
      }

      this.logger.log(
        `Automation found: ${automation.action_type}`,
        'AutomationService',
      );
      return automation;
    } catch (error) {
      this.logger.error(
        `Error in findOne(): ${error.message}`,
        error.stack,
        'AutomationService',
      );
      throw error;
    }
  }

  async update(
    id: number,
    updateAutomationDto: UpdateAutomationDto,
  ): Promise<Automation> {
    try {
      this.logger.log(
        `Updating automation with ID: ${id}`,
        'AutomationService',
      );

      const automation = await this.findOne(id);

      Object.assign(automation, updateAutomationDto);
      const updatedAutomation =
        await this.automationRepository.save(automation);

      this.logger.log(
        `Automation updated successfully: ${updatedAutomation.id}`,
        'AutomationService',
      );
      return updatedAutomation;
    } catch (error) {
      this.logger.error(
        `Error in update(): ${error.message}`,
        error.stack,
        'AutomationService',
      );
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    try {
      this.logger.log(
        `Deleting automation with ID: ${id}`,
        'AutomationService',
      );

      const automation = await this.findOne(id);
      await this.automationRepository.remove(automation);

      this.logger.log(
        `Automation deleted successfully: ${id}`,
        'AutomationService',
      );
    } catch (error) {
      this.logger.error(
        `Error in remove(): ${error.message}`,
        error.stack,
        'AutomationService',
      );
      throw error;
    }
  }
}
