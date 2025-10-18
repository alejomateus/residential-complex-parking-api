import { Test, TestingModule } from '@nestjs/testing';
import { ParkingSpotLotteryController } from './parking-spot-lottery.controller';

describe('ParkingSpotLotteryController', () => {
  let controller: ParkingSpotLotteryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ParkingSpotLotteryController],
    }).compile();

    controller = module.get<ParkingSpotLotteryController>(ParkingSpotLotteryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
