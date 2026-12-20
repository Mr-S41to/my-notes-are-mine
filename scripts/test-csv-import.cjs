const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');

const source = fs.readFileSync('src/import/csvImport.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const imported = new Module('csvImport');
imported._compile(compiled, 'csvImport.js');
const { parseNotesCsv, mergeNotes } = imported.exports;

const fields = ['id', 'titulo', 'conteudo', 'criadaEm', 'modificadaEm', 'tags', 'fundo'];
const row = ['1', 'Uma "nota"', '<p>Primeira\nsegunda</p>', '2026-01-01T00:00:00.000Z',
  '2026-01-02T00:00:00.000Z', '["estudo"]', 'space'];
const csv = (rows) => rows.map((cells) => cells.map((cell) => '"' + cell.replace(/"/g, '""') + '"').join(',')).join('\r\n');
const [note] = parseNotesCsv('\uFEFF' + csv([fields, row]));
assert.equal(note.title, row[1]);
assert.equal(note.content, row[2]);
assert.deepEqual(note.tags, ['estudo']);
assert.equal(parseNotesCsv(csv([[...fields].reverse(), [...row].reverse()]))[0].id, '1');
assert.throws(() => parseNotesCsv(csv([[...fields.slice(0, -1), 'tema'], row])), /Campos diferentes/);
assert.throws(() => parseNotesCsv(csv([fields, [...row.slice(0, -2), 'invalid', 'space']])), /Dados inválidos/);
assert.throws(() => parseNotesCsv(csv([fields]) + '\r\n"aberto'), /aspas/);
const result = mergeNotes([note], [
  { ...note },
  { ...note, id: '2' },
  { ...note, updatedAt: note.updatedAt + 1000, title: 'Atualizada' },
  { ...note, id: '3', title: 'Nova' },
]);
assert.equal(result.added, 1);
assert.equal(result.updated, 1);
assert.equal(result.skipped, 2);
assert.equal(result.notes.length, 2);
console.log('Testes de importação CSV passaram.');
