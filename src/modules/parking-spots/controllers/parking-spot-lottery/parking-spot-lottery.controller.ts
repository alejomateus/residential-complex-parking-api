import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ParkingSpotLotteryDTO } from '../../dto/parking-spot-lottery.dto';
import { ParkingSpotLotteryService } from '../../services/parking-spot-lottery/parking-spot-lottery.service';

@Controller('parking-spot-lottery')
export class ParkingSpotLotteryController {
  constructor(
    private readonly parkingSpotLotteryService: ParkingSpotLotteryService,
  ) {}
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async scheduleTask(@Body() dto: ParkingSpotLotteryDTO): Promise<any> {
    return await this.parkingSpotLotteryService.createLottery(
      dto.executionDate,
    );
  }

  @Get()
  async getCurrentLotery() {
    return await this.parkingSpotLotteryService.parkingSpotLotteryExist();
  }
}
