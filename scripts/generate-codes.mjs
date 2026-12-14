#!/usr/bin/env node
/**
 * Converts a CSV of parties & guests into Supabase SQL INSERT statements
 * with unique, cryptographically random 6-character uppercase hex codes.
 *
 * Usage:
 *   node scripts/generate-codes.mjs guests.csv > supabase/seed.sql
 *
 * Accepted CSV formats (with header row):
 *   Format A (one row per guest):
 *     party_name,guest_name
 *     Familia Morales Quirós,Carlos Morales
 *     Familia Morales Quirós,Sofía Quirós
 *
 *   Format B (optional 3rd column `hex_code` if you want to pin specific codes):
 *     party_name,guest_name,hex_code
 *     Familia Morales Quirós,Carlos Morales,A1B2C3
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function printUsage() {
  console.error(
    [
      'Uso: node scripts/generate-codes.mjs <archivo.csv>',
      '',
      'Formato esperado del CSV (UTF-8 con encabezado):',
      '  party_name,guest_name[,hex_code]',
      '',
      'Ejemplo:',
      '  party_name,guest_name',
      '  Familia Morales Quirós,Carlos Morales',
      '  Familia Morales Quirós,Sofía Quirós',
      '  Andrés y Valeria,Andrés Solís',
      '  Andrés y Valeria,Valeria Fernández',
    ].join('\n')
  );
}

/**
 * Simple RFC-4180 CSV line parser supporting quoted fields and escaped quotes.
 */
function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function escapeSql(str) {
  return `'${str.replace(/'/g, "''")}'`;
}

function generateUniqueHexCode(usedCodes) {
  while (true) {
    const code = crypto.randomBytes(3).toString('hex').toUpperCase();
    if (!usedCodes.has(code)) {
      usedCodes.add(code);
      return code;
    }
  }
}

function main() {
  const csvArg = process.argv[2];
  if (!csvArg || csvArg === '--help' || csvArg === '-h') {
    printUsage();
    process.exit(csvArg ? 0 : 1);
  }

  const csvPath = path.resolve(process.cwd(), csvArg);
  if (!fs.existsSync(csvPath)) {
    console.error(`Error: no se encontró el archivo "${csvPath}"`);
    process.exit(1);
  }

  const rawContent = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = rawContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    console.error('Error: el CSV debe incluir un encabezado y al menos una fila.');
    process.exit(1);
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const partyIdx = headers.findIndex((h) =>
    ['party_name', 'party', 'grupo', 'familia'].includes(h)
  );
  const guestIdx = headers.findIndex((h) =>
    ['guest_name', 'full_name', 'guest', 'invitado', 'nombre'].includes(h)
  );
  const codeIdx = headers.findIndex((h) =>
    ['hex_code', 'code', 'codigo'].includes(h)
  );

  if (partyIdx === -1 || guestIdx === -1) {
    console.error(
      'Error: el CSV debe contener columnas `party_name` y `guest_name` (o `grupo` e `invitado`).'
    );
    process.exit(1);
  }

  const usedCodes = new Set();
  /** @type {Map<string, { partyName: string, hexCode: string | null, guests: string[] }>} */
  const partiesMap = new Map();

  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    const partyName = cols[partyIdx];
    const guestName = cols[guestIdx];
    const explicitCode =
      codeIdx !== -1 && cols[codeIdx]
        ? cols[codeIdx].replace(/#/g, '').trim().toUpperCase()
        : null;

    if (!partyName || !guestName) continue;

    if (explicitCode && !/^[0-9A-F]{4,8}$/.test(explicitCode)) {
      console.error(
        `Error en fila ${i + 1}: código hex inválido "${explicitCode}" (debe ser 4–8 caracteres 0-9A-F).`
      );
      process.exit(1);
    }

    if (!partiesMap.has(partyName)) {
      if (explicitCode) {
        if (usedCodes.has(explicitCode)) {
          console.error(
            `Error en fila ${i + 1}: código hex duplicado "${explicitCode}".`
          );
          process.exit(1);
        }
        usedCodes.add(explicitCode);
      }
      partiesMap.set(partyName, {
        partyName,
        hexCode: explicitCode,
        guests: [],
      });
    }

    partiesMap.get(partyName).guests.push(guestName);
  }

  const parties = Array.from(partiesMap.values()).map((party) => ({
    ...party,
    hexCode: party.hexCode || generateUniqueHexCode(usedCodes),
  }));

  const output = [];
  output.push('-- ============================================================================');
  output.push(`-- Generado automáticamente el ${new Date().toISOString()}`);
  output.push(`-- Total de invitaciones (grupos): ${parties.length}`);
  output.push(
    `-- Total de invitados: ${parties.reduce((acc, p) => acc + p.guests.length, 0)}`
  );
  output.push('-- ============================================================================');
  output.push('-- Resumen de códigos:');
  for (const party of parties) {
    output.push(`--   ${party.hexCode} | ${party.partyName} (${party.guests.length})`);
  }
  output.push('');
  output.push('BEGIN;');
  output.push('');

  for (const party of parties) {
    const guestValues = party.guests
      .map((guest, idx) => `    (${escapeSql(guest)}, ${idx + 1})`)
      .join(',\n');

    output.push(`-- ${party.partyName} (${party.hexCode})`);
    output.push('WITH inserted_party AS (');
    output.push('  INSERT INTO public.parties (hex_code, party_name)');
    output.push(`  VALUES (${escapeSql(party.hexCode)}, ${escapeSql(party.partyName)})`);
    output.push('  ON CONFLICT (hex_code) DO NOTHING');
    output.push('  RETURNING id');
    output.push(')');
    output.push('INSERT INTO public.guests (party_id, full_name, sort_order)');
    output.push('SELECT inserted_party.id, g.full_name, g.sort_order');
    output.push('FROM inserted_party');
    output.push('CROSS JOIN (');
    output.push('  VALUES');
    output.push(guestValues);
    output.push(') AS g(full_name, sort_order);');
    output.push('');
  }

  output.push('COMMIT;');
  const finalSql = `${output.join('\n')}\n`;

  const outArg = process.argv[3];
  if (outArg) {
    const outPath = path.resolve(process.cwd(), outArg);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, finalSql, 'utf8');
    console.error(
      `Archivo generado correctamente en "${outPath}" (${parties.length} grupos, ${parties.reduce((acc, p) => acc + p.guests.length, 0)} invitados).`
    );
  } else {
    process.stdout.write(finalSql);
  }
}

main();
