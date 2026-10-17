import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { EmailService } from '../notifications/email.service';
import { AuthService } from './auth.service';

describe('AuthService.updateAdminCredentials', () => {
  const currentPassword = 'CurrentPass1!';
  const newPassword = 'UpdatedPass2!';
  let service: AuthService;
  let db: {
    user: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };
  let passwordHash: string;

  beforeEach(async () => {
    passwordHash = await bcrypt.hash(currentPassword, 4);
    db = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };
    service = new AuthService(
      db as unknown as DatabaseService,
      {} as JwtService,
      {} as EmailService,
    );
  });

  it('rejects an incorrect current password without updating the account', async () => {
    db.user.findUnique.mockResolvedValue({
      id: 'admin-id',
      email: 'admin@example.com',
      fullName: 'Admin',
      passwordHash,
      status: 'active',
      role: { name: 'admin' },
    });

    await expect(service.updateAdminCredentials('admin-id', {
      currentPassword: 'WrongPassword1!',
      password: newPassword,
    })).rejects.toThrow('Current password is incorrect.');
    expect(db.user.update).not.toHaveBeenCalled();
  });

  it('updates the password only after verifying the current password', async () => {
    db.user.findUnique.mockResolvedValue({
      id: 'admin-id',
      email: 'admin@example.com',
      fullName: 'Admin',
      passwordHash,
      status: 'active',
      role: { name: 'admin' },
    });
    db.user.update.mockImplementation(async ({ data }) => ({
      id: 'admin-id',
      email: 'admin@example.com',
      fullName: 'Admin',
      role: { name: 'admin' },
      passwordHash: data.passwordHash,
    }));

    const result = await service.updateAdminCredentials('admin-id', {
      currentPassword,
      password: newPassword,
    });
    const savedHash = db.user.update.mock.calls[0][0].data.passwordHash;

    expect(result.user).toMatchObject({ id: 'admin-id', role: 'admin' });
    await expect(bcrypt.compare(newPassword, savedHash)).resolves.toBe(true);
    await expect(bcrypt.compare(currentPassword, savedHash)).resolves.toBe(false);
  });

  it('does not allow learner accounts to update admin credentials', async () => {
    db.user.findUnique.mockResolvedValue({
      id: 'learner-id',
      email: 'learner@example.com',
      fullName: 'Learner',
      passwordHash,
      status: 'active',
      role: { name: 'learner' },
    });

    await expect(service.updateAdminCredentials('learner-id', {
      currentPassword,
      password: newPassword,
    })).rejects.toThrow('Administrator access required.');
    expect(db.user.update).not.toHaveBeenCalled();
  });
});
