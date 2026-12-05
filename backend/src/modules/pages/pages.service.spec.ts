import { Repository } from 'typeorm';
import { Page, PageImagePlacement, PageRoute } from '../../database/entities';
import { PagesService } from './pages.service';

describe('PagesService image placements', () => {
  it('looks up only the active image for the normalized route and slot', async () => {
    const pageId = 'a'.repeat(24);
    const pageRoutes = {
      findOneBy: jest.fn().mockResolvedValue({ _id: pageId }),
    };
    const placements = {
      findOne: jest.fn().mockResolvedValue({
        page_id: pageId,
        route: '/auth/register',
        slot_key: 'auth-visual',
        image_url: '/uploads/register-image.jpg',
        is_active: true,
      }),
    };
    const service = new PagesService(
      {} as unknown as Repository<Page>,
      pageRoutes as unknown as Repository<PageRoute>,
      placements as unknown as Repository<PageImagePlacement>,
    );

    await service.findImagePlacement('register', 'AUTH-VISUAL');

    expect(pageRoutes.findOneBy).toHaveBeenCalledWith({
      route_path: '/auth/register',
    });
    expect(placements.findOne).toHaveBeenCalledWith({
      where: {
        page_id: pageId,
        route: '/auth/register',
        slot_key: 'auth-visual',
        is_active: true,
      },
      order: { updatedAt: 'DESC', createdAt: 'DESC' },
    });
  });
});
