import { BadRequestException } from '@nestjs/common';

export class CSVParser {
  /**
   * Parse CSV buffer into rows
   * Handles basic CSV format with comma separation
   */
  static parseCSV(buffer: Buffer, encoding: BufferEncoding = 'utf-8'): string[][] {
    try {
      const text = buffer.toString(encoding);
      const lines = text.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        throw new BadRequestException('File must contain header and at least one data row');
      }

      return lines.map((line, index) => {
        // Simple CSV parser: split by comma but handle quoted fields
        return this.parseCSVLine(line);
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to parse CSV file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Parse a single CSV line handling quoted fields
   */
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          current += '"';
          i++;
        } else {
          // Toggle quotes
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        // Field separator
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    // Add final field
    result.push(current.trim());
    return result;
  }

  /**
   * Convert header row to normalized field names
   */
  static normalizeHeaders(headers: string[]): string[] {
    return headers.map(h =>
      h
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '')
    );
  }

  /**
   * Convert CSV rows to objects using normalized headers
   */
  static rowsToObjects(rows: string[][], normalizedHeaders: string[]): Record<string, string>[] {
    if (rows.length < 1) {
      return [];
    }

    return rows.slice(1).map((row, rowIndex) => {
      const obj: Record<string, string> = {};
      normalizedHeaders.forEach((header, index) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });
  }

  /**
   * Parse entire CSV file to objects
   */
  static parseCSVToObjects(buffer: Buffer): { headers: string[]; data: Record<string, string>[] } {
    const rows = this.parseCSV(buffer);

    if (rows.length < 1) {
      throw new BadRequestException('CSV file is empty');
    }

    const headers = rows[0];
    const normalizedHeaders = this.normalizeHeaders(headers);
    const data = this.rowsToObjects(rows, normalizedHeaders);

    return { headers, data };
  }
}
