import { Module } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { AuthenticationModule } from '../authentication/authentication.module';
import { ParkingSpotLotteryController } from './controllers/parking-spot-lottery/parking-spot-lottery.controller';
import { ParkingSpotRequestController } from './controllers/parking-spot-request/parking-spot-request.controller';
import { ParkingSpotsController } from './controllers/parking-spots.controller';
import { ParkingSpotLotteryService } from './services/parking-spot-lottery/parking-spot-lottery.service';
import { ParkingSpotsService } from './services/parking-spots.service';

@Module({
  imports: [AuthenticationModule],
  controllers: [
    ParkingSpotsController,
    ParkingSpotRequestController,
    ParkingSpotLotteryController,
  ],
  providers: [
    ParkingSpotsService,
    ParkingSpotLotteryService,
    SchedulerRegistry,
  ],
  exports: [ParkingSpotsService],
})
export class ParkingSpotsModule {}
