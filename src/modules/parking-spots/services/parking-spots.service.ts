import { Injectable } from '@nestjs/common';
import { ErrorManager } from '@utils/error.manager';
import { FirebaseAdmin, InjectFirebaseAdmin } from 'nestjs-firebase';
import { ParkingSpotDTO } from '../dto/parking-spots.dto';
import { IParkingSpot } from '../models/parking-spots.interface';

@Injectable()
export class ParkingSpotsService {
  private readonly parkingSpotsCollection =
    this.firebase.firestore.collection('parking-spots');

  constructor(
    @InjectFirebaseAdmin() private readonly firebase: FirebaseAdmin,
  ) {}

  async create(
    data: Omit<ParkingSpotDTO, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<IParkingSpot> {
    try {
      if (await this.parkingSpotExist(data)) {
        throw new ErrorManager({
          type: 'BAD_REQUEST',
          message: 'The parking spot exists now',
        });
      }
      const now = new Date();
      const parkingSpot = {
        ...data,
        createdAt: now,
        updatedAt: now,
      } as IParkingSpot;
      const docRef = await this.parkingSpotsCollection.add(parkingSpot);
      return { id: docRef.id, ...parkingSpot };
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }

  async find(type?: string[]): Promise<any> {
    try {
      let query = this.parkingSpotsCollection;

      const snapshot = type
        ? await query.where('type', 'in', type).get()
        : await query.get();
      const parkingSpots = snapshot.docs.map(
        (
          doc: FirebaseFirestore.QueryDocumentSnapshot<
            FirebaseFirestore.DocumentData,
            FirebaseFirestore.DocumentData
          >,
        ) => {
          const parkingSpot = doc.data();
          parkingSpot.createdAt = parkingSpot.createdAt
            ?.toDate()
            .toLocaleString();
          parkingSpot.updatedAt = parkingSpot.updatedAt
            ?.toDate()
            .toLocaleString();
          return { id: doc.id, ...parkingSpot };
        },
      );

      return parkingSpots;
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }

  async findByUserId(id?: string): Promise<any> {
    try {
      let query = this.parkingSpotsCollection;
      console.log(id);
      
      const snapshot = await query.where('userId', '==', id).limit(1).get();
      const parkingSpots = snapshot.docs.map(
        (
          doc: FirebaseFirestore.QueryDocumentSnapshot<
            FirebaseFirestore.DocumentData,
            FirebaseFirestore.DocumentData
          >,
        ) => {
          const parkingSpot = doc.data();
          parkingSpot.createdAt = parkingSpot.createdAt
            ?.toDate()
            .toLocaleString();
          parkingSpot.updatedAt = parkingSpot.updatedAt
            ?.toDate()
            .toLocaleString();
          return { id: doc.id, ...parkingSpot };
        },
      );

      return parkingSpots;
    } catch (error) {
      console.log(error);
      
      throw ErrorManager.createSignatureError(error.message);
    }
  }
  async findOne(id: string): Promise<IParkingSpot> {
    try {
      const doc = await this.parkingSpotsCollection.doc(id).get();
      if (!doc.exists) {
        throw new ErrorManager({
          type: 'NOT_FOUND',
          message: 'The parkingSpot not exists',
        });
      }
      const parkingSpot: any = doc.data();
      delete parkingSpot.password;
      parkingSpot.createdAt = parkingSpot.createdAt?.toDate().toLocaleString();
      parkingSpot.updatedAt = parkingSpot.updatedAt?.toDate().toLocaleString();
      return { id: doc.id, ...parkingSpot };
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }
  async parkingSpotExist(data: ParkingSpotDTO): Promise<boolean> {
    const snapshot = await this.parkingSpotsCollection
      .where('name', '==', data.name)
      .get();
    return !snapshot.empty;
  }

  async update(
    id: string,
    data: Partial<ParkingSpotDTO>,
  ): Promise<IParkingSpot> {
    console.log(id, data);

    try {
      const doc = await this.parkingSpotsCollection.doc(id).get();
      if (!doc.exists) {
        throw new ErrorManager({
          type: 'NOT_FOUND',
          message: 'The parkingSpot not exists',
        });
      }
      const updatedData = {
        ...data,
        updatedAt: new Date(),
      };
      await this.parkingSpotsCollection.doc(id).update(updatedData);
      return await this.findOne(id);
    } catch (error) {
      console.log(error);

      throw ErrorManager.createSignatureError(error.message);
    }
  }

  public async delete(id: string): Promise<boolean> {
    try {
      await this.parkingSpotsCollection.doc(id).delete();
      return true;
    } catch (error) {
      throw ErrorManager.createSignatureError(error.message);
    }
  }

  async updateComunalParkingSpots() {
    const parkingSpots: any[] = await this.find(['comunal']);
    for (let index = 0; index < parkingSpots.length; index++) {
      const element = parkingSpots[index];
      await this.update(element.id, { available: true, userId: '' });
    }
  }
}
