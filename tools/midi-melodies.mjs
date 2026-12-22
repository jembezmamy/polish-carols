#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parseMidi, extractMelodyCandidates, candidatePreview, formatBeat } from '../lib/midi.mjs';

const USAGE = `Usage: node tools/midi-melodies.mjs <file.mid> [options]

Extract all candidate monophonic melodies from a Standard MIDI File.
The tool reports every candidate with its source track/channel, role, range,
note count and heuristic stats. It does NOT choose the main melody for you —
inspect the candidates (or their exported JSON) and select the one that matches
the song's lyrics and structure.

Options:
  --candidate <id>   Show the complete note list for one candidate (e.g. c1)
  --json             Print machine-readable JSON (all candidates, or one with --candidate)
  --help, -h         Show this help

Examples:
  npm run midi-melodies -- song.mid
  npm run midi-melodies -- song.mid --candidate c2
  npm run midi-melodies -- song.mid --json > candidates.json
`;

function parseArgs(argv) {
  const options = { candidate: null, json: false, help: false, file: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--candidate') {
      if (i + 1 >= argv.length) throw new Error('--candidate requires an ID, e.g. --candidate c1');
      options.candidate = argv[++i];
    } else if (arg.startsWith('--candidate=')) {
      options.candidate = arg.slice('--candidate='.length);
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    } else if (!options.file) {
      options.file = arg;
    } else {
      throw new Error(`unexpected extra argument: ${arg}`);
    }
  }
  return options;
}

function publicMeta(extracted, file) {
  return {
    file,
    format: extracted.format,
    trackCount: extracted.trackCount,
    ppqn: extracted.ppqn,
    bpm: extracted.bpm,
    timeSignature: extracted.timeSignature,
    keySignature: extracted.keySignature,
    tempoChangeCount: extracted.tempos.length,
    skippedDrumNotes: extracted.skippedDrumNotes,
    melodicStreams: extracted.melodicStreams,
    candidateCount: extracted.candidates.length,
    selectionNote: 'Candidates are listed with heuristic stats only; choose the main melody yourself.',
  };
}

function printReport(extracted, file) {
  const time = `${extracted.timeSignature.numerator}/${extracted.timeSignature.denominator}`;
  console.log(`MIDI: ${file}`);
  console.log(
    `Format ${extracted.format} | ${extracted.trackCount} track(s) | ${extracted.ppqn} PPQN | ` +
      `tempo ${Math.round(extracted.bpm * 100) / 100} BPM | time ${time} | key ${extracted.keySignature.name} ` +
      `${extracted.keySignature.mode === 1 ? 'minor' : 'major'}`,
  );
  console.log(
    `Analyzed ${extracted.melodicStreams} pitched track/channel stream(s); skipped ${extracted.skippedDrumNotes} drum note(s). ` +
      `Extracted ${extracted.candidates.length} candidate melody line(s).`,
  );
  console.log('');
  console.log('Heuristic stats only — inspect and decide which candidate is the main melody.');
  console.log('');

  for (const candidate of extracted.candidates) {
    const names = [candidate.trackName, candidate.instrumentName].filter(Boolean);
    const nameText = names.length ? ` names="${names.join(' / ')}"` : '';
    console.log(
      `  ${candidate.id}  score=${candidate.heuristicScore}  track=${candidate.trackNumber} ch=${candidate.channel} ` +
        `role=${candidate.role}${nameText}`,
    );
    console.log(
      `      notes=${candidate.noteCount} range=${candidate.lowNote}-${candidate.highNote} ` +
        `(${candidate.rangeSemitones} semitones, avg MIDI ${candidate.averageMidi}) ` +
        `start=${formatBeat(candidate.startBeat)} beats duration=${formatBeat(candidate.durationBeats)} beats ` +
        `stepwise=${candidate.stepwiseRatio} sourceMonophonic=${candidate.sourceMonophonic ? 'yes' : 'no'} ` +
        `maxOverlap=${candidate.sourceMaxOverlap} program=${candidate.program} ${candidate.programName}`,
    );
    console.log(`      preview: ${candidatePreview(candidate)}`);
  }

  console.log('');
  console.log('Inspect one candidate:');
  console.log(`  node tools/midi-melodies.mjs ${JSON.stringify(file)} --candidate ${extracted.candidates[0]?.id || 'c1'}`);
  console.log('Export full JSON:');
  console.log(`  node tools/midi-melodies.mjs ${JSON.stringify(file)} --json`);
}

function printCandidateDetail(candidate, meta) {
  const time = `${meta.timeSignature.numerator}/${meta.timeSignature.denominator}`;
  const names = [candidate.trackName, candidate.instrumentName].filter(Boolean);
  console.log(`Candidate ${candidate.id}`);
  console.log(`  source: track ${candidate.trackNumber}, channel ${candidate.channel}, role ${candidate.role}`);
  if (names.length) console.log(`  names: ${names.join(' / ')}`);
  console.log(
    `  program: ${candidate.program} ${candidate.programName} | score: ${candidate.heuristicScore} (heuristic only)`,
  );
  console.log(
    `  notes: ${candidate.noteCount} | range: ${candidate.lowNote}-${candidate.highNote} (${candidate.rangeSemitones} semitones) | ` +
      `start: ${formatBeat(candidate.startBeat)} beats | duration: ${formatBeat(candidate.durationBeats)} beats | ` +
      `time ${time} | key ${meta.keySignature.name} | PPQN ${meta.ppqn}`,
  );
  console.log('');
  console.log('   #  start    dur    note  midi  vel');
  candidate.notes.forEach((note, index) => {
    const start = formatBeat(note.startBeat).padStart(8);
    const dur = formatBeat(note.durationBeats).padStart(6);
    console.log(
      `${String(index + 1).padStart(4)} ${start} ${dur}  ${note.note.padStart(4)}  ${String(note.pitch).padStart(4)}  ${String(note.velocity).padStart(3)}`,
    );
  });
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`error: ${error.message}\n`);
    console.error(USAGE);
    process.exit(2);
  }

  if (options.help) {
    console.log(USAGE);
    return;
  }
  if (!options.file) {
    console.error('error: missing MIDI file argument\n');
    console.error(USAGE);
    process.exit(2);
  }

  const file = path.resolve(options.file);
  if (!fs.existsSync(file)) {
    console.error(`error: file not found: ${file}`);
    process.exit(2);
  }

  let extracted;
  try {
    const buffer = fs.readFileSync(file);
    const parsed = parseMidi(buffer);
    extracted = extractMelodyCandidates(parsed);
  } catch (error) {
    console.error(`error: could not read MIDI: ${error.message}`);
    process.exit(1);
  }

  const selected = options.candidate
    ? extracted.candidates.find((candidate) => candidate.id === options.candidate)
    : null;

  if (options.candidate && !selected) {
    const available = extracted.candidates.map((candidate) => candidate.id).join(', ') || '(none)';
    console.error(`error: candidate "${options.candidate}" not found; available: ${available}`);
    process.exit(2);
  }

  const meta = publicMeta(extracted, file);

  if (options.json) {
    if (options.candidate) {
      console.log(JSON.stringify({ meta, candidate: selected }, null, 2));
    } else {
      console.log(JSON.stringify({ meta, candidates: extracted.candidates }, null, 2));
    }
    return;
  }

  if (options.candidate) {
    printCandidateDetail(selected, meta);
  } else {
    printReport(extracted, file);
  }
}

main();
