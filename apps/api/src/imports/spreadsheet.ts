import { BadRequestException } from '@nestjs/common';
import ExcelJS from 'exceljs';
import { parse } from 'csv-parse/sync';

/** A cell is plain text, or a marker for an Excel formula (never evaluated, always rejected downstream). */
export type Cell = string | { formula: true };

export interface ParsedSheet {
  kind: 'csv' | 'xlsx';
  headers: string[];
  /** Data rows only (header excluded). `rowNumber` of rows[i] in the file is i + 2. */
  rows: Cell[][];
}

const MAX_COLUMNS = 50;
const MAX_CELL_CHARS = 5000;
const MAX_UNCOMPRESSED_BYTES = 60 * 1024 * 1024;

export function detectKind(buf: Buffer, filename: string): 'csv' | 'xlsx' {
  const ext = filename.toLowerCase().split('.').pop();
  const isZip = buf.length > 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
  if (ext === 'xlsx' && isZip) return 'xlsx';
  if (ext === 'csv' && !isZip && !buf.subarray(0, 4096).includes(0)) return 'csv';
  throw new BadRequestException('Upload a .csv or .xlsx file (the file contents must match its extension)');
}

/** Sum of declared uncompressed sizes from the zip central directory: rejects zip bombs before inflating. */
function declaredUncompressedSize(buf: Buffer): number {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new BadRequestException('Corrupt .xlsx file');
  const entries = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  let total = 0;
  for (let i = 0; i < entries; i++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) throw new BadRequestException('Corrupt .xlsx file');
    total += buf.readUInt32LE(p + 24);
    p += 46 + buf.readUInt16LE(p + 28) + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return total;
}

function cellText(v: ExcelJS.CellValue): Cell {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'object') {
    if ('formula' in v || 'sharedFormula' in v) return { formula: true };
    if ('richText' in v) return v.richText.map((r) => r.text).join('');
    if ('text' in v) return String(v.text);
    if ('error' in v) return '';
  }
  return '';
}

export async function parseSpreadsheet(buf: Buffer, filename: string, maxRows: number): Promise<ParsedSheet> {
  const kind = detectKind(buf, filename);
  let table: Cell[][];

  if (kind === 'csv') {
    try {
      table = parse(buf.toString('utf8'), {
        bom: true,
        delimiter: [',', ';', '\t'],
        skip_empty_lines: true,
        relax_column_count: true,
        to: maxRows + 2, // one extra record so the row-limit check below can see an overflow
        max_record_size: 100_000,
      }) as string[][];
    } catch {
      throw new BadRequestException('Could not read the CSV file');
    }
  } else {
    if (declaredUncompressedSize(buf) > MAX_UNCOMPRESSED_BYTES) throw new BadRequestException('Spreadsheet is too large');
    const wb = new ExcelJS.Workbook();
    try {
      await wb.xlsx.load(buf as unknown as ExcelJS.Buffer);
    } catch {
      throw new BadRequestException('Could not read the Excel file');
    }
    const ws = wb.worksheets[0];
    if (!ws) throw new BadRequestException('The workbook has no sheets');
    if (ws.rowCount > maxRows + 1) throw new BadRequestException(`Too many rows (maximum ${maxRows})`);
    if (ws.columnCount > MAX_COLUMNS) throw new BadRequestException(`Too many columns (maximum ${MAX_COLUMNS})`);
    table = [];
    ws.eachRow({ includeEmpty: false }, (row) => {
      const cells: Cell[] = [];
      for (let c = 1; c <= ws.columnCount; c++) cells.push(cellText(row.getCell(c).value));
      table.push(cells);
    });
  }

  if (table.length === 0) throw new BadRequestException('The file is empty');
  if (table.length - 1 > maxRows) throw new BadRequestException(`Too many rows (maximum ${maxRows})`);

  const headers = table[0]!.map((h) => (typeof h === 'string' ? h.trim() : ''));
  if (headers.length > MAX_COLUMNS) throw new BadRequestException(`Too many columns (maximum ${MAX_COLUMNS})`);
  if (headers.some((h) => !h)) throw new BadRequestException('Every column needs a header in the first row');
  if (new Set(headers.map((h) => h.toLowerCase())).size !== headers.length) throw new BadRequestException('Column headers must be unique');

  const rows = table.slice(1).map((r) =>
    headers.map((_, i): Cell => {
      const c = r[i] ?? '';
      if (typeof c === 'string') {
        if (c.length > MAX_CELL_CHARS) throw new BadRequestException('A cell is too long');
        return c.trim();
      }
      return c;
    }),
  );
  return { kind, headers, rows };
}
