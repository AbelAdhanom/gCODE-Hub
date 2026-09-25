import { BadRequestException } from '@nestjs/common';

export interface DuplicateCheckConfig {
  field?: string | string[]; // Single field or array of fields for composite key
  caseSensitive?: boolean;
}

export class DuplicateChecker {
  /**
   * Check if a value already exists in the database
   * Supports single field or composite key checking
   */
  static async checkDuplicate(
    repository: any,
    row: Record<string, string>,
    config: DuplicateCheckConfig,
    rowIndex: number,
  ): Promise<void> {
    if (!config.field) {
      return; // No duplicate check configured
    }

    const field = config.field;
    const isSingleField = typeof field === 'string';
    const fieldName = isSingleField ? field : field[0];

    if (!row[fieldName]) {
      return; // Field is empty, skip duplicate check
    }

    let query: any;

    if (isSingleField) {
      // Single field duplicate check
      query = {
        [field]: config.caseSensitive ? row[field] : row[field]?.toLowerCase(),
      };
    } else {
      // Composite key duplicate check
      query = {};
      field.forEach((f) => {
        query[f] = config.caseSensitive ? row[f] : row[f]?.toLowerCase();
      });
    }

    const existing = await repository.findFirst({
      where: query,
    });

    if (existing) {
      const fieldStr = isSingleField ? field : `${field.join(' + ')}`;
      throw new BadRequestException(
        `Row ${rowIndex}: Duplicate found. A record with ${fieldStr} "${row[fieldName]}" already exists.`,
      );
    }
  }

  /**
   * Check duplicates within the import batch itself
   */
  static checkBatchDuplicates(
    data: Record<string, string>[],
    fields: string | string[],
    caseSensitive: boolean = false,
  ): void {
    const seen = new Set<string>();
    const fieldArray = typeof fields === 'string' ? [fields] : fields;

    data.forEach((row, index) => {
      const key = fieldArray
        .map((f) => (caseSensitive ? row[f] : row[f]?.toLowerCase()))
        .filter((v) => v)
        .join('|');

      if (!key) return; // Skip empty keys

      if (seen.has(key)) {
        throw new BadRequestException(
          `Row ${index + 2}: Duplicate found within the batch (${fieldArray.join(', ')} = "${key}")`,
        );
      }

      seen.add(key);
    });
  }
}
