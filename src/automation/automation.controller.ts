import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AutomationService } from './automation.service';
import { CreateAutomationDto } from './dto/create-automation.dto';
import { UpdateAutomationDto } from './dto/update-automation.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '../auth/enums/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Logger } from '@nestjs/common';
import { ApiResponse } from '../common/helpers/response.helper';

@ApiTags('Automations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('automations')
export class AutomationController {
  private readonly logger = new Logger(AutomationController.name);

  constructor(private readonly automationService: AutomationService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new automation' })
  @SwaggerApiResponse({
    status: HttpStatus.CREATED,
    description: 'Automation successfully created',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Associated Activity not found',
  })
  async create(@Body() createAutomationDto: CreateAutomationDto) {
    try {
      this.logger.log('Creating a new automation...');
      const automation =
        await this.automationService.create(createAutomationDto);

      return ApiResponse.created('Automation created successfully', {
        id: automation.id,
        action_type: automation.action_type,
        parameters: automation.parameters,
        frequency: automation.frequency,
        activity_id: automation.activity.id,
        uuid: automation.uuid,
        created_at: automation.created_at,
      });
    } catch (error) {
      this.logger.error(`Error creating automation: ${error.message}`);
      throw error;
    }
  }

  @Get()
  @Roles(Role.ADMIN, Role.USER)
  @ApiOperation({ summary: 'Get all automations' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'List of automations',
  })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    try {
      this.logger.log(
        `Fetching all automations - Page: ${page}, Limit: ${limit}`,
      );
      const { data, total } = await this.automationService.findAll({
        page,
        limit,
      });

      return ApiResponse.success('Automations retrieved successfully', {
        automations: data.map((automation) => ({
          id: automation.id,
          action_type: automation.action_type,
          parameters: automation.parameters,
          frequency: automation.frequency,
          activity_id: automation.activity.id,
          uuid: automation.uuid,
          created_at: automation.created_at,
        })),
        total,
        page,
        limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching automations: ${error.message}`);
      throw error;
    }
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.USER)
  @ApiOperation({ summary: 'Get automation by ID' })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'Automation found',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Automation not found',
  })
  async findOne(@Param('id') id: number) {
    try {
      this.logger.log(`Fetching automation with ID: ${id}`);
      return await this.automationService.findOne(id);
    } catch (error) {
      this.logger.error(`Error fetching automation: ${error.message}`);
      throw error;
    }
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update an automation' })
  @SwaggerApiResponse({
    status: HttpStatus.OK,
    description: 'Automation successfully updated',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Automation not found',
  })
  async update(
    @Param('id') id: number,
    @Body() updateAutomationDto: UpdateAutomationDto,
  ) {
    try {
      this.logger.log(`Updating automation with ID: ${id}`);
      return await this.automationService.update(id, updateAutomationDto);
    } catch (error) {
      this.logger.error(`Error updating automation: ${error.message}`);
      throw error;
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete an automation' })
  @SwaggerApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Automation successfully deleted',
  })
  @SwaggerApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Automation not found',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: number) {
    try {
      this.logger.log(`Deleting automation with ID: ${id}`);
      await this.automationService.remove(id);
    } catch (error) {
      this.logger.error(`Error deleting automation: ${error.message}`);
      throw error;
    }
  }
}
