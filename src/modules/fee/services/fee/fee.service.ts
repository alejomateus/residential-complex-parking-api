import { Injectable } from '@nestjs/common';
import { ErrorManager } from '@utils/error.manager';
import { FirebaseAdmin, InjectFirebaseAdmin } from 'nestjs-firebase';
import { ParkingSpotsService } from '../../../parking-spots/services/parking-spots.service';
import { FeeDTO } from '../../dto/fee';
import { Fee } from '../../models/fee';

@Injectable()
export class FeeService {
  minuteFee = 60;
  freeMinutes = 1;
  private readonly feeCollection = this.firebase.firestore.collection('fee');

  constructor(
    @InjectFirebaseAdmin() private readonly firebase: FirebaseAdmin,
    private readonly parkingSpotsService: ParkingSpotsService,
  ) {}

  async create(data: FeeDTO): Promise<Fee> {
    try {
      const now = new Date();
      const fee = {
        ...data,
        startDateTime: now.getTime(),
        endDateTime: now.getTime(),
        createdAt: now,
      } as Fee;
      const docRef = await this.feeCollection.add(fee);
      await this.parkingSpotsService.update(data.parkingSlotId, {
        available: false,
      });
      return { id: docRef.id, ...fee };
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }

  async update(parkingSlotId: string): Promise<Fee> {
    try {
      const doc = await this.feeCollection
        .doc((await this.find(parkingSlotId)).id)
        .get();
      if (!doc.exists) {
        throw new ErrorManager({
          type: 'NOT_FOUND',
          message: 'The fee not exists',
        });
      }
      const updatedData = {
        ...(doc.data() as Fee),
        total: this.calculateFee(doc.data().startDateTime),
        endDateTime: new Date().getTime(),
      };
      await this.feeCollection.doc(doc.id).update(updatedData);
      const newFee = await this.feeCollection.doc(doc.id).get();
      await this.parkingSpotsService.update(parkingSlotId, {
        available: true,
      });
      return { id: doc.id, ...(newFee.data() as Fee) };
    } catch (error) {
      console.log(error);

      throw ErrorManager.createSignatureError(error.message);
    }
  }
  
  calculateFee(startDateTime: number): number {
    const value = (new Date().getTime() - startDateTime) / 60000;
    console.log(value);

    if (value > this.freeMinutes) {
      return value * this.minuteFee;
    } else {
      return 0;
    }
  }

  async find(parkingSlotId: string): Promise<Fee> {
    try {
      const snapshot = await this.feeCollection
        .where('parkingSlotId', '==', parkingSlotId)
        .orderBy('createdAt', 'desc')
        .limit(1)
        .get();
      const fees = snapshot.docs.map(
        (
          doc: FirebaseFirestore.QueryDocumentSnapshot<
            FirebaseFirestore.DocumentData,
            FirebaseFirestore.DocumentData
          >,
        ) => {
          const fee = doc.data();
          return { id: doc.id, ...fee };
        },
      ) as Fee[];

      return fees[0];
    } catch (error) {
      console.log(error);

      throw ErrorManager.createSignatureError(error.message);
    }
  }
}
