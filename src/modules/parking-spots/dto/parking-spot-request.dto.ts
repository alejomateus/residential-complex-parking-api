import {
  IsNotEmpty,
  IsString
} from '@nestjs/class-validator';

export class ParkingSpotLotteryRequestDTO {
  @IsNotEmpty()
  @IsString()
  executionDate: string;
}
