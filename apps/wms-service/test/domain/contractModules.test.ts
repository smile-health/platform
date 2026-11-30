import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';

// Modul kontrak (repository interface, DTO, tipe bersama) harus bisa dimuat tanpa efek samping
// (tanpa koneksi DB/Redis) dan ekspor berupa nilai (kalau ada) harus terdefinisi.
const roots = ['src/domain/repositories', 'src/domain/services', 'src/application/dtos', 'src/shared/types'];

for (const root of roots) {
  const dir = path.resolve(process.cwd(), root);
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'));
  test(`${root}: semua modul dapat dimuat tanpa efek samping`, async () => {
    for (const file of files) {
      const mod = await import(path.join(dir, file));
      for (const [name, value] of Object.entries(mod)) {
        assert.notEqual(value, undefined, `${root}/${file} mengekspor ${name} undefined`);
      }
    }
    assert.ok(files.length > 0);
  });
}
