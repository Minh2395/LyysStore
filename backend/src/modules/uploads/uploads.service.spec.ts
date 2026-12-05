import { DataSource, Repository } from 'typeorm';
import {
  EntityType,
  PageImagePlacement,
  PageRoute,
  Upload,
} from '../../database/entities';
import { UploadsService } from './uploads.service';

describe('UploadsService page placements', () => {
  it('stores the first uploaded image as the active canonical route slot', async () => {
    const pageId = 'a'.repeat(24);
    const files = [
      { filename: 'register-image.jpg', size: 12 },
      { filename: 'extra-image.jpg', size: 14 },
    ] as Express.Multer.File[];
    const routeRepository = {
      findOneBy: jest.fn().mockResolvedValue({
        _id: pageId,
        route_path: '/auth/register',
      }),
    };
    const uploadTransactionRepository = {
      create: jest.fn((value) => value),
      save: jest.fn((records) =>
        Promise.resolve(
          records.map((record, index) => ({
            ...record,
            _id: `${index}`.padStart(24, '0'),
          })),
        ),
      ),
    };
    const placementRepository = {
      create: jest.fn((value) => value),
      findOneBy: jest.fn().mockResolvedValue(null),
      save: jest.fn((placement) => Promise.resolve(placement)),
    };
    const manager = {
      getRepository: jest.fn((entity) =>
        entity === Upload ? uploadTransactionRepository : placementRepository,
      ),
    };
    const dataSource = {
      transaction: jest.fn((run) => run(manager)),
    };
    const service = new UploadsService(
      {} as unknown as Repository<Upload>,
      routeRepository as unknown as Repository<PageRoute>,
      dataSource as unknown as DataSource,
    );

    await service.savePagePlacementFiles(
      files,
      'b'.repeat(24),
      pageId,
      '/register',
      'AUTH-VISUAL',
    );

    expect(routeRepository.findOneBy).toHaveBeenCalledWith({
      _id: pageId,
      route_path: '/auth/register',
    });
    expect(uploadTransactionRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/uploads/register-image.jpg',
        entity_type: EntityType.PAGE,
        entity_id: pageId,
      }),
    );
    expect(placementRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        page_id: pageId,
        route: '/auth/register',
        slot_key: 'auth-visual',
        image_url: '/uploads/register-image.jpg',
        is_active: true,
      }),
    );
  });
});
