import { Injectable, Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { FirebaseAdmin, InjectFirebaseAdmin } from 'nestjs-firebase';
import { ErrorManager } from '../../../../utils/error.manager';
import { AuthenticationService } from '../../../authentication/services/authentication.service';
import { ParkingSpotsService } from '../parking-spots.service';
@Injectable()
export class ParkingSpotLotteryService {
  private readonly logger = new Logger('Sorteo de parqueadero');
  private readonly parkingSpotRequestsCollection =
    this.firebase.firestore.collection('parking-spot-requests');
  private readonly parkingSpotLotteryCollection =
    this.firebase.firestore.collection('parking-spot-lottery');
  private readonly db: FirebaseFirestore.Firestore;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    @InjectFirebaseAdmin() private readonly firebase: FirebaseAdmin,
    private authenticationService: AuthenticationService,
    private parkingSpotService: ParkingSpotsService,
  ) {
    this.db = this.firebase.firestore;
  }

  generateCronTime(date: Date): string {
    const seconds = date.getSeconds();
    const minutes = date.getMinutes();
    const hours = date.getHours();
    const dayOfMonth = date.getDate();
    const month = date.getMonth() + 1;
    const dayOfWeek = '*';
    return `${seconds} ${minutes} ${hours} ${dayOfMonth} ${month} ${dayOfWeek}`;
  }

  scheduleOneTimeTask(name: string, runAt: Date, callback: () => void) {
    const cronTime = this.generateCronTime(runAt);
    console.log(cronTime);

    const job = new CronJob(
      cronTime,
      async () => {
        this.logger.log(
          `Tarea dinámica '${name}' ejecutándose a la hora programada: ${runAt.toISOString()}`,
        );
        callback();

        this.schedulerRegistry.deleteCronJob(name);
        this.logger.log(`Tarea dinámica '${name}' eliminada del registro.`);
      },
      null,
      true,
    );

    this.schedulerRegistry.addCronJob(name, job);
    this.createParkingSpotLottery(new Date(runAt).toISOString());
    this.logger.log(
      `Tarea '${name}' programada para ejecutarse en: ${runAt.toLocaleString()} con cron: ${cronTime}`,
    );
  }

  async createLottery(executionDate: string) {
    const runAt = new Date(executionDate);
    if ((await this.parkingSpotLotteryExist()).length > 0) {
      throw new ErrorManager({
        type: 'BAD_REQUEST',
        message: 'The parking spot lottery exists now',
      });
    }
    const taskToExecute = async () => {
      await this.assignSpot();

      await this.deleteSpotLottery();
    };

    try {
      await this.parkingSpotLotteryExist();
      this.scheduleOneTimeTask('lottery', runAt, taskToExecute);

      return {
        message: `Tarea lottery programada exitosamente. Se ejecutará en la hora local del servidor a las: ${runAt.toISOString()}`,
        scheduledFor: executionDate,
      };
    } catch (error) {}
  }

  async createParkingSpotLottery(executionDate: string): Promise<any> {
    try {
      if ((await this.parkingSpotLotteryExist()).length > 0) {
        throw new ErrorManager({
          type: 'BAD_REQUEST',
          message: 'The parking spot lottery exists now',
        });
      }
      const now = new Date();
      const parkingSpot = {
        executionDate,
        createdAt: now,
        updatedAt: now,
      } as any;
      const docRef = await this.parkingSpotLotteryCollection.add(parkingSpot);
      return { id: docRef.id, ...parkingSpot };
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }

  assignSpot = async () => {
    await this.parkingSpotService.updateComunalParkingSpots();
    const snapshot = await this.parkingSpotRequestsCollection.get();
    const requests = (
      snapshot.docs.map(
        (
          doc: FirebaseFirestore.QueryDocumentSnapshot<
            FirebaseFirestore.DocumentData,
            FirebaseFirestore.DocumentData
          >,
        ) => {
          const request = doc.data();
          return { id: doc.id, ...request };
        },
      ) as any[]
    ).map((item) => item.userId);

    const parkingSpots: any[] = (
      await this.parkingSpotService.find(['comunal'])
    )
      .map((item) => item.id)
      .sort(() => Math.random() - 0.5);
    console.log(parkingSpots);
    console.log(requests);

    const arr = requests;
    let i = arr.length;
    while (i > 0) {
      const j = Math.floor(Math.random() * i--);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const winners = arr.slice(0, 3);
    for (let index = 0; index < parkingSpots.length; index++) {
      if (index + 1 > winners.length) {
        break;
      }
      await this.parkingSpotService.update(parkingSpots[index], { userId: winners[index], available: false });
    }
  };

  async parkingSpotLotteryExist(): Promise<any[]> {
    const snapshot = await this.parkingSpotLotteryCollection
      .orderBy('executionDate', 'desc')
      .limit(1)
      .get();
    const lotteries = snapshot.docs.map(
      (
        doc: FirebaseFirestore.QueryDocumentSnapshot<
          FirebaseFirestore.DocumentData,
          FirebaseFirestore.DocumentData
        >,
      ) => {
        const lottery = doc.data();
        return { id: doc.id, ...lottery };
      },
    ) as any[];
    return snapshot.empty ? [] : lotteries;
  }

  async deleteSpotLottery(): Promise<any> {
    const lottery = await this.parkingSpotLotteryExist();
    if (lottery.length > 0) {
      const snapshot = await this.parkingSpotRequestsCollection
        .get();
      const batch = this.db.batch();
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      await this.parkingSpotLotteryCollection.doc(lottery[0].id).delete();
      return true;
    }
    return false;
  }

  async createRequest(token: string): Promise<boolean> {
    try {
      const userId = this.authenticationService.getDataFromToken(token).id;
      if (await this.parkingSpotRequestExist(userId)) {
        throw new ErrorManager({
          type: 'BAD_REQUEST',
          message: 'The parking spot request exists now',
        });
      }
      const lotteries = await this.parkingSpotLotteryExist();
      if (lotteries.length === 0) {
        throw new ErrorManager({
          type: 'BAD_REQUEST',
          message: 'The parking spot lottery not exists now',
        });
      }
      const now = new Date();
      const parkingSpotRequest = {
        userId,
        parkingSpotLotteryId: lotteries[0].id,
        createdAt: now,
        updatedAt: now,
      };
      await this.parkingSpotRequestsCollection.add(parkingSpotRequest);
      return true;
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }

  async parkingSpotRequestExist(userId: any): Promise<boolean> {
    const snapshot = await this.parkingSpotRequestsCollection
      .where('userId', '==', userId)
      .get();
    return !snapshot.empty;
  }
}
