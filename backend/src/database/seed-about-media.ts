import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import { DataSource, EntityManager, In } from 'typeorm';
import {
  DATABASE_ENTITIES,
  EntityType,
  Page,
  PageType,
  Upload,
  UploadType,
} from './entities';

const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);

const SYSTEM_UPLOAD_OWNER_ID = '000000000000000000000000';
const aboutSlug = 'about';
const uploadsRoot = path.resolve(__dirname, '../../uploads');
const aboutRoot = path.join(uploadsRoot, 'about');
const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);

async function seedAboutMedia(manager: EntityManager) {
  const pageRepository = manager.getRepository(Page);
  const uploadRepository = manager.getRepository(Upload);
  const files = fs
    .readdirSync(aboutRoot, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        imageExtensions.has(path.extname(entry.name).toLowerCase()),
    )
    .map((entry) => entry.name)
    .sort();

  if (!files.length) {
    throw new Error(`No About page images were found in ${aboutRoot}`);
  }

  let page = await pageRepository.findOneBy({ slug: aboutSlug });
  let createdPage = false;
  if (!page) {
    page = pageRepository.create({
      title: 'Giới thiệu',
      slug: aboutSlug,
      route_path: null,
      is_system_route: false,
      content:
        'Trang giới thiệu LYYS Store. Hình ảnh của trang được quản lý trong Hình ảnh và phương tiện.',
      type: PageType.PAGE,
      is_published: true,
      is_access_restricted: false,
      access_roles: [],
      access_user_ids: [],
      banner_url: `/uploads/about/${files[0]}`,
    });
    page = await pageRepository.save(page);
    createdPage = true;
  } else if (page.is_system_route) {
    page.is_system_route = false;
    page.route_path = null;
    page.type = PageType.PAGE;
    page.is_published = true;
    if (!page.banner_url) page.banner_url = `/uploads/about/${files[0]}`;
    page = await pageRepository.save(page);
  } else if (!page.banner_url) {
    page.banner_url = `/uploads/about/${files[0]}`;
    page = await pageRepository.save(page);
  }

  const urls = files.map((file) => `/uploads/about/${file}`);
  const existing = await uploadRepository.find({
    where: {
      entity_type: EntityType.PAGE,
      entity_id: page._id,
      url: In(urls),
    },
  });
  const existingUrls = new Set(existing.map((record) => record.url));
  const records = files.flatMap((file) => {
    const url = `/uploads/about/${file}`;
    if (existingUrls.has(url)) return [];
    return [
      uploadRepository.create({
        url,
        type: UploadType.IMAGE,
        size: fs.statSync(path.join(aboutRoot, file)).size,
        entity_type: EntityType.PAGE,
        entity_id: page._id,
        uploaded_by: SYSTEM_UPLOAD_OWNER_ID,
      }),
    ];
  });
  if (records.length) await uploadRepository.save(records);

  return {
    createdPage,
    page,
    importedImages: records.length,
    totalImages: files.length,
  };
}

async function main() {
  const password = process.env.MYSQL_PASSWORD;
  if (!password) {
    throw new Error('MYSQL_PASSWORD is not configured in backend/.env');
  }

  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || '3306'),
    username: process.env.MYSQL_USER || 'lyys_store',
    password,
    database: process.env.MYSQL_DATABASE || 'lyys_store',
    entities: DATABASE_ENTITIES,
    synchronize: false,
  });

  try {
    await dataSource.initialize();
    const result = await dataSource.transaction(seedAboutMedia);
    console.log(
      `About media seed complete: ${
        result.createdPage ? 'page created' : 'page already exists'
      }, ${result.importedImages} images registered (${result.totalImages} files found).`,
    );
  } finally {
    if (dataSource.isInitialized) await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('About media seed failed:', error);
  process.exitCode = 1;
});
