#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  collectSongFiles,
  formatValidationResult,
  validateSongs,
} from '../lib/validate.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(projectRoot, 'data');
const files = collectSongFiles(dataDir, process.argv.slice(2));

if (files.length === 0) {
  console.error('No song Markdown files found.');
  process.exit(1);
}

const { ok, results } = validateSongs(files);
console.log(`Validating ${results.length} song${results.length === 1 ? '' : 's'}:`);
for (const result of results) {
  console.log(formatValidationResult(result, { projectRoot }));
}

const errors = results.reduce((sum, result) => sum + result.errors.length, 0);
const warnings = results.reduce((sum, result) => sum + result.warnings.length, 0);
if (!ok) {
  console.error(`\nValidation failed: ${errors} error${errors === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log(`\nValidation passed: ${errors} errors, ${warnings} warnings.`);
