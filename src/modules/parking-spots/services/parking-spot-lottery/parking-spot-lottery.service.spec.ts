import { Test, TestingModule } from '@nestjs/testing';
import { ParkingSpotLotteryService } from './parking-spot-lottery.service';

describe('ParkingSpotLotteryService', () => {
  let service: ParkingSpotLotteryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ParkingSpotLotteryService],
    }).compile();

    service = module.get<ParkingSpotLotteryService>(ParkingSpotLotteryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
