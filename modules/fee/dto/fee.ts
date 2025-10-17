import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength
} from '@nestjs/class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Fee } from '../models/fee';

export class FeeDTO implements Fee {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @MaxLength(6)
  licensePlate: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  observations: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  phone: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  parkingSlotId: string;
}

export class FeeUpdateDTO extends PartialType(FeeDTO) {}
