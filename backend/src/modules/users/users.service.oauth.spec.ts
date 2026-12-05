jest.mock('api-query-params', () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock('uuid', () => ({ v4: () => 'test-uuid' }));
jest.mock('../../helpers/util', () => ({
  hashPasswordHelper: jest.fn().mockResolvedValue('test-hashed-password'),
}));

import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { Repository } from 'typeorm';
import { AccountType, User, UserRole } from '../../database/entities';
import { UsersService } from './users.service';

describe('UsersService OAuth', () => {
  const repository = {
    findOneBy: jest.fn(),
    create: jest.fn((user: Partial<User>) => user),
    save: jest.fn(),
    update: jest.fn(),
  };
  const mailer = { sendMail: jest.fn() };
  const service = new UsersService(
    repository as unknown as Repository<User>,
    mailer as unknown as MailerService,
  );
  const originalFetch = global.fetch;

  afterEach(() => {
    jest.clearAllMocks();
    global.fetch = originalFetch;
  });

  it('creates a Lyys account from a verified Google identity', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation((user: Partial<User>) =>
      Promise.resolve({ ...user, _id: 'user-id' }),
    );
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'google-id',
          name: 'Lyys Customer',
          email: 'Customer@Example.com',
          email_verified: true,
        }),
        { status: 200 },
      ),
    ) as typeof fetch;

    const user = await service.authenticateOAuth('google', 'provider-token');

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Lyys Customer',
        email: 'customer@example.com',
        account_type: AccountType.GOOGLE,
        role: UserRole.USER,
        is_active: true,
      }),
    );
    expect(repository.save).toHaveBeenCalled();
    expect(user._id).toBe('user-id');
  });

  it('links a verified Facebook email to an existing local account', async () => {
    const existingUser = {
      _id: 'existing-id',
      email: 'customer@example.com',
      account_type: AccountType.LOCAL,
      is_active: true,
      is_deleted: false,
    } as User;
    repository.findOneBy.mockResolvedValue(existingUser);
    repository.update.mockResolvedValue({ affected: 1 });
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'facebook-id',
          name: 'Lyys Customer',
          email: 'customer@example.com',
        }),
        { status: 200 },
      ),
    ) as typeof fetch;

    await expect(
      service.authenticateOAuth('facebook', 'provider-token'),
    ).resolves.toMatchObject({ _id: 'existing-id' });
    expect(repository.update).toHaveBeenCalledWith(
      { _id: 'existing-id' },
      { account_type: AccountType.FACEBOOK },
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects a Google profile without a verified email', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'google-id',
          email: 'customer@example.com',
          email_verified: false,
        }),
        { status: 200 },
      ),
    ) as typeof fetch;

    await expect(
      service.authenticateOAuth('google', 'provider-token'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(repository.findOneBy).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects unsupported provider names before contacting the provider', async () => {
    await expect(
      Reflect.apply(service.authenticateOAuth, service, [
        'github',
        'provider-token',
      ]),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(global.fetch).toBe(originalFetch);
  });
});
