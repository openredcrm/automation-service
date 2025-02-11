import { IsNotEmpty, IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAutomationDto {
  @ApiProperty({ description: 'Type of action for the automation' })
  @IsNotEmpty()
  @IsString()
  action_type: string;

  @ApiProperty({
    description: 'Optional parameters for the automation',
    required: false,
  })
  @IsOptional()
  @IsString()
  parameters?: string;

  @ApiProperty({ description: 'Frequency of the automation', required: false })
  @IsOptional()
  @IsString()
  frequency?: string;

  @ApiProperty({ description: 'Activity ID associated with the automation' })
  @IsNotEmpty()
  activity_id: number;
}
