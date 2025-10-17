import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength
} from '@nestjs/class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CommonDBAttributes } from '@types-enum/common-attributes.type';
import { IParkingSpot } from '../models/parking-spots.interface';
import { ParkigSpotEnum } from '../types/parking-spot.enum';

export class ParkingSpotDTO implements Omit<IParkingSpot, CommonDBAttributes> {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  available: boolean;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(ParkigSpotEnum)
  type: ParkigSpotEnum;

  @ApiProperty()
  @IsOptional()
  @IsString()
  userId: string;
}

export class ParkingSpotUpdateDTO extends PartialType(ParkingSpotDTO) {}
