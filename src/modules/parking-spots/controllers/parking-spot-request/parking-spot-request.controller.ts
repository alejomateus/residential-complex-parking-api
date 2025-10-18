import { Controller, Headers, Post } from '@nestjs/common';
import { ParkingSpotLotteryService } from '../../services/parking-spot-lottery/parking-spot-lottery.service';

@Controller('parking-spot-request')
export class ParkingSpotRequestController {
  constructor(
    private readonly parkingSpotLotteryService: ParkingSpotLotteryService,
  ) {}
  @Post()
  async getParkingSpotRequest(@Headers('authorization') authHeader: string) {
    return await this.parkingSpotLotteryService.createRequest(
      authHeader.split(' ')[1],
    );
  }
}
