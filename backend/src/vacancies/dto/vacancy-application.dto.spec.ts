import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { VacancyApplicationDto } from './vacancy-application.dto';

describe('VacancyApplicationDto', () => {
  it('rejects malformed application data before persistence', async () => {
    const dto = plainToInstance(VacancyApplicationDto, {
      firstName: '',
      lastName: '',
      email: 'not-an-email',
      coverLetter: '',
      cvUrl: 12345 as any,
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(5);
  });

  it('accepts a valid application payload', async () => {
    const dto = plainToInstance(VacancyApplicationDto, {
      firstName: 'Trsit',
      lastName: 'Tester',
      email: 'test@example.com',
      coverLetter: 'Application summary',
      cvUrl: 'https://example.com/resume.pdf',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
