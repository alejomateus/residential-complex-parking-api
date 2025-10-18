import {
  IsNotEmpty,
  IsString
} from '@nestjs/class-validator';

export class ParkingSpotLotteryDTO {
  @IsNotEmpty()
  @IsString()
  executionDate: string;
}
