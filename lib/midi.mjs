const GM_INSTRUMENTS = [
  'Acoustic Grand Piano', 'Bright Acoustic Piano', 'Electric Grand Piano', 'Honky-tonk Piano',
  'Electric Piano 1', 'Electric Piano 2', 'Harpsichord', 'Clavi',
  'Celesta', 'Glockenspiel', 'Music Box', 'Vibraphone',
  'Marimba', 'Xylophone', 'Tubular Bells', 'Dulcimer',
  'Drawbar Organ', 'Percussive Organ', 'Rock Organ', 'Church Organ',
  'Reed Organ', 'Accordion', 'Harmonica', 'Tango Accordion',
  'Acoustic Guitar (nylon)', 'Acoustic Guitar (steel)', 'Electric Guitar (jazz)', 'Electric Guitar (clean)',
  'Electric Guitar (muted)', 'Overdriven Guitar', 'Distortion Guitar', 'Guitar Harmonics',
  'Acoustic Bass', 'Electric Bass (finger)', 'Electric Bass (pick)', 'Fretless Bass',
  'Slap Bass 1', 'Slap Bass 2', 'Synth Bass 1', 'Synth Bass 2',
  'Violin', 'Viola', 'Cello', 'Contrabass',
  'Tremolo Strings', 'Pizzicato Strings', 'Orchestral Harp', 'Timpani',
  'String Ensemble 1', 'String Ensemble 2', 'Synth Strings 1', 'Synth Strings 2',
  'Choir Aahs', 'Voice Oohs', 'Synth Voice', 'Orchestra Hit',
  'Trumpet', 'Trombone', 'Tuba', 'Muted Trumpet',
  'French Horn', 'Brass Section', 'Synth Brass 1', 'Synth Brass 2',
  'Soprano Sax', 'Alto Sax', 'Tenor Sax', 'Baritone Sax',
  'Oboe', 'English Horn', 'Bassoon', 'Clarinet',
  'Piccolo', 'Flute', 'Recorder', 'Pan Flute',
  'Blown Bottle', 'Shakuhachi', 'Whistle', 'Ocarina',
  'Lead 1 (square)', 'Lead 2 (sawtooth)', 'Lead 3 (calliope)', 'Lead 4 (chiff)',
  'Lead 5 (charang)', 'Lead 6 (voice)', 'Lead 7 (fifths)', 'Lead 8 (bass + lead)',
  'Pad 1 (new age)', 'Pad 2 (warm)', 'Pad 3 (polysynth)', 'Pad 4 (choir)',
  'Pad 5 (bowed)', 'Pad 6 (metallic)', 'Pad 7 (halo)', 'Pad 8 (sweep)',
  'FX 1 (rain)', 'FX 2 (soundtrack)', 'FX 3 (crystal)', 'FX 4 (atmosphere)',
  'FX 5 (brightness)', 'FX 6 (goblins)', 'FX 7 (echoes)', 'FX 8 (sci-fi)',
  'Sitar', 'Banjo', 'Shamisen', 'Koto',
  'Kalimba', 'Bag pipe', 'Fiddle', 'Shanai',
  'Tinkle Bell', 'Agogo', 'Steel Drums', 'Woodblock',
  'Taiko Drum', 'Melodic Tom', 'Synth Drum', 'Reverse Cymbal',
  'Guitar Fret Noise', 'Breath Noise', 'Seashore', 'Bird Tweet',
  'Telephone Ring', 'Helicopter', 'Applause', 'Gunshot',
];

const KEY_MAJOR = ['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
const KEY_MINOR = ['Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#'];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToNoteName(midi) {
  const rounded = Math.round(midi);
  return `${NOTE_NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
}

function decodeText(buffer) {
  const utf8 = buffer.toString('utf8');
  return (utf8.includes('\uFFFD') ? buffer.toString('latin1') : utf8)
    .replace(/\0/g, '')
    .trim();
}

function readVarLen(buffer, pos, end, label = 'MIDI') {
  let value = 0;
  for (let i = 0; i < 4; i += 1) {
    if (pos >= end) throw new Error(`${label}: truncated variable-length quantity`);
    const byte = buffer[pos];
    pos += 1;
    value = (value << 7) | (byte & 0x7f);
    if ((byte & 0x80) === 0) return { value, next: pos };
  }
  throw new Error(`${label}: variable-length quantity is too long`);
}

function parseTrack(buffer, start, length, trackIndex) {
  const end = start + length;
  let pos = start;
  let tick = 0;
  let runningStatus = null;
  const track = {
    index: trackIndex,
    name: '',
    instrumentName: '',
    notes: [],
  };
  const openNotes = new Map();
  const programs = new Map();
  const tempos = [];
  const timeSignatures = [];
  const keySignatures = [];

  const closeNote = (channel, pitch, velocity, closedAt, isNoteOff = false) => {
    const key = `${channel}:${pitch}`;
    const stack = openNotes.get(key);
    if (!stack || stack.length === 0) return;
    const note = stack.shift();
    if (stack.length === 0) openNotes.delete(key);
    const endTick = Math.max(closedAt, note.startTick + 1);
    track.notes.push({
      trackIndex,
      channel,
      startTick: note.startTick,
      endTick,
      pitch,
      velocity: isNoteOff ? note.velocity : velocity || note.velocity,
      program: note.program,
    });
  };

  const readData = () => {
    if (pos >= end) throw new Error(`MIDI track ${trackIndex + 1}: unexpected end of track`);
    const byte = buffer[pos];
    if (byte >= 0x80) {
      pos += 1;
      return byte;
    }
    if (runningStatus == null) {
      throw new Error(`MIDI track ${trackIndex + 1}: missing running status`);
    }
    return runningStatus;
  };

  while (pos < end) {
    const delta = readVarLen(buffer, pos, end, `MIDI track ${trackIndex + 1}`);
    tick += delta.value;
    pos = delta.next;

    const statusByte = buffer[pos];
    let status;
    if (statusByte >= 0x80) {
      status = statusByte;
      pos += 1;
      if (status < 0xf0) runningStatus = status;
      else runningStatus = null;
    } else {
      status = readData();
    }

    if (status === 0xff) {
      if (pos >= end) break;
      const metaType = buffer[pos];
      pos += 1;
      const lenInfo = readVarLen(buffer, pos, end, `MIDI track ${trackIndex + 1}`);
      pos = lenInfo.next;
      const dataStart = pos;
      const dataEnd = dataStart + lenInfo.value;
      if (dataEnd > end) throw new Error(`MIDI track ${trackIndex + 1}: truncated meta event`);
      const data = buffer.subarray(dataStart, dataEnd);

      if (metaType === 0x03) track.name = decodeText(data);
      else if (metaType === 0x04) track.instrumentName = decodeText(data);
      else if (metaType === 0x51 && data.length >= 3) {
        tempos.push({ tick, microsecondsPerQuarter: data.readUIntBE(0, 3) });
      } else if (metaType === 0x58 && data.length >= 2) {
        timeSignatures.push({
          tick,
          numerator: data[0],
          denominator: 2 ** data[1],
          clocksPerTick: data[2] ?? 0,
          thirtySecondNotesPerQuarter: data[3] ?? 0,
        });
      } else if (metaType === 0x59 && data.length >= 2) {
        keySignatures.push({
          tick,
          sharpsFlats: data.readInt8(0),
          mode: data[1],
        });
      } else if (metaType === 0x2f) {
        pos = dataEnd;
        break;
      }
      pos = dataEnd;
      continue;
    }

    if (status === 0xf0 || status === 0xf7) {
      const lenInfo = readVarLen(buffer, pos, end, `MIDI track ${trackIndex + 1}`);
      pos = lenInfo.next + lenInfo.value;
      if (pos > end) throw new Error(`MIDI track ${trackIndex + 1}: truncated SysEx event`);
      continue;
    }

    if ((status & 0xf0) === 0xf0) {
      // System common messages are not normally found in SMF tracks, but skip them safely.
      const dataBytes = status === 0xf1 ? 1 : status === 0xf2 ? 2 : status === 0xf3 ? 1 : 0;
      pos += dataBytes;
      continue;
    }

    const type = status & 0xf0;
    const channel = status & 0x0f;
    const dataBytes = type === 0xc0 || type === 0xd0 ? 1 : 2;
    if (pos + dataBytes > end) {
      throw new Error(`MIDI track ${trackIndex + 1}: truncated channel event`);
    }
    const d1 = buffer[pos];
    const d2 = dataBytes === 2 ? buffer[pos + 1] : 0;
    pos += dataBytes;

    if (type === 0x90 && d2 > 0) {
      const key = `${channel}:${d1}`;
      if (!openNotes.has(key)) openNotes.set(key, []);
      openNotes.get(key).push({
        startTick: tick,
        velocity: d2,
        program: programs.get(channel) ?? 0,
      });
    } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
      closeNote(channel, d1, 0, tick, true);
    } else if (type === 0xc0) {
      programs.set(channel, d1);
    } else if (type === 0xb0 && d1 === 120) {
      // All sound off / all notes off — close orphaned notes rather than leaving them hanging.
      if (d2 === 0 || d2 === 123 || d2 === 120) {
        for (const [key, stack] of [...openNotes.entries()]) {
          const [channelText, pitchText] = key.split(':');
          while (stack.length > 0) {
            closeNote(Number(channelText), Number(pitchText), 0, tick, true);
          }
        }
      }
    }
  }

  for (const [key, stack] of [...openNotes.entries()]) {
    const [channelText, pitchText] = key.split(':');
    while (stack.length > 0) {
      closeNote(Number(channelText), Number(pitchText), 0, Math.max(tick, stack[0].startTick + 1), true);
    }
  }

  track.notes.sort((a, b) => a.startTick - b.startTick || a.pitch - b.pitch || a.endTick - b.endTick);
  return { track, tempos, timeSignatures, keySignatures };
}

export function parseMidi(buffer) {
  if (!Buffer.isBuffer(buffer)) buffer = Buffer.from(buffer);
  if (buffer.length < 14) throw new Error('MIDI file is too short');
  if (buffer.toString('ascii', 0, 4) !== 'MThd') throw new Error('not a Standard MIDI File (missing MThd header)');

  const headerLength = buffer.readUInt32BE(4);
  if (headerLength < 6 || 8 + headerLength > buffer.length) throw new Error('invalid MIDI header length');
  const format = buffer.readUInt16BE(8);
  const trackCount = buffer.readUInt16BE(10);
  const divisionRaw = buffer.readUInt16BE(12);
  if (divisionRaw & 0x8000) {
    throw new Error('SMPTE time division is not supported; expected PPQN ticks per quarter note');
  }
  const ppqn = divisionRaw;
  if (!ppqn) throw new Error('invalid MIDI PPQN division (0)');

  const tracks = [];
  const tempos = [];
  const timeSignatures = [];
  const keySignatures = [];
  let pos = 8 + headerLength;

  while (pos + 8 <= buffer.length && tracks.length < trackCount) {
    const id = buffer.toString('ascii', pos, pos + 4);
    const length = buffer.readUInt32BE(pos + 4);
    const dataStart = pos + 8;
    const dataEnd = dataStart + length;
    if (dataEnd > buffer.length) throw new Error(`MIDI chunk ${id} extends past end of file`);
    if (id === 'MTrk') {
      const parsed = parseTrack(buffer, dataStart, length, tracks.length);
      tracks.push(parsed.track);
      tempos.push(...parsed.tempos);
      timeSignatures.push(...parsed.timeSignatures);
      keySignatures.push(...parsed.keySignatures);
    }
    pos = dataEnd;
  }

  tempos.sort((a, b) => a.tick - b.tick);
  timeSignatures.sort((a, b) => a.tick - b.tick);
  keySignatures.sort((a, b) => a.tick - b.tick);

  const firstTempo = tempos[0];
  const bpm = firstTempo ? 60000000 / firstTempo.microsecondsPerQuarter : 120;
  const firstTimeSig = timeSignatures[0] || { numerator: 4, denominator: 4 };
  const firstKeySig = keySignatures[0] || { sharpsFlats: 0, mode: 0 };
  const keyNames = firstKeySig.mode === 1 ? KEY_MINOR : KEY_MAJOR;

  return {
    format,
    trackCount: tracks.length,
    ppqn,
    tracks,
    tempos,
    timeSignatures,
    keySignatures,
    bpm,
    timeSignature: {
      numerator: firstTimeSig.numerator,
      denominator: firstTimeSig.denominator,
    },
    keySignature: {
      sharpsFlats: firstKeySig.sharpsFlats,
      mode: firstKeySig.mode,
      name: keyNames[firstKeySig.sharpsFlats + 7] || 'C',
    },
  };
}

function round(value, places = 6) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function computeMaxOverlap(notes) {
  const events = [];
  for (const note of notes) {
    events.push({ tick: note.startTick, delta: 1 });
    events.push({ tick: note.endTick, delta: -1 });
  }
  events.sort((a, b) => a.tick - b.tick || a.delta - b.delta);
  let active = 0;
  let max = 0;
  for (const event of events) {
    active += event.delta;
    if (active > max) max = active;
  }
  return max;
}

function pickLine(notes, pick, tolerance) {
  const sorted = [...notes].sort(
    (a, b) => a.startTick - b.startTick || a.pitch - b.pitch || a.endTick - b.endTick,
  );
  const groups = [];
  for (const note of sorted) {
    const last = groups[groups.length - 1];
    if (!last || note.startTick - last.startTick > tolerance) {
      groups.push({ startTick: note.startTick, notes: [note] });
    } else {
      last.notes.push(note);
    }
  }

  const picks = groups.map((group) => {
    const byPitch = [...group.notes].sort((a, b) =>
      pick === 'bottom' ? a.pitch - b.pitch || a.startTick - b.startTick : b.pitch - a.pitch || a.startTick - b.startTick,
    );
    return { ...byPitch[0], startTick: group.startTick };
  });

  return picks.map((note, index) => {
    const nextStart = picks[index + 1]?.startTick ?? Infinity;
    const endTick = Math.max(note.startTick + 1, Math.min(note.endTick, nextStart));
    return { ...note, startTick: note.startTick, endTick };
  });
}

function sameLine(a, b) {
  if (a.length !== b.length) return false;
  return a.every(
    (note, index) =>
      note.startTick === b[index].startTick &&
      note.endTick === b[index].endTick &&
      note.pitch === b[index].pitch,
  );
}

function buildStats(line, stream, sourceMaxOverlap, role, ppqn) {
  const pitches = line.map((note) => note.pitch);
  const low = Math.min(...pitches);
  const high = Math.max(...pitches);
  const intervals = [];
  for (let i = 1; i < pitches.length; i += 1) intervals.push(Math.abs(pitches[i] - pitches[i - 1]));
  const stepwiseCount = intervals.filter((interval) => interval > 0 && interval <= 2).length;
  const startTick = line[0].startTick;
  const endTick = Math.max(...line.map((note) => note.endTick));
  const durationBeats = (endTick - startTick) / ppqn;
  const noteDurations = line.map((note) => (note.endTick - note.startTick) / ppqn);
  const avgDuration = noteDurations.reduce((a, b) => a + b, 0) / noteDurations.length;
  const density = avgDuration > 0 ? 1 / avgDuration : 0;
  const programs = [...new Set(line.map((note) => note.program))];
  const program = programs[0] ?? 0;
  const programName = GM_INSTRUMENTS[program] || `Program ${program}`;
  const metadata = `${stream.trackName} ${stream.instrumentName} ${programName}`.toLowerCase();

  let heuristicScore = 0;
  if (sourceMaxOverlap <= 1) heuristicScore += 25;
  else if (role === 'top') heuristicScore += 12;
  else if (role === 'bottom') heuristicScore -= 5;
  if (/melod|lead|vocal|voice|sopran|śpiew|wokal|flute|flet|violin|skrzyp|oboe|clarinet|klarnet|trumpet|trąb|recorder|choir|chór|solo/i.test(metadata)) {
    heuristicScore += 25;
  }
  const averageMidi = pitches.reduce((a, b) => a + b, 0) / pitches.length;
  if (averageMidi >= 60) heuristicScore += 8;
  else if (averageMidi < 48) heuristicScore -= 4;
  if (high - low >= 5 && high - low <= 24) heuristicScore += 5;
  heuristicScore += Math.round((stepwiseCount / Math.max(1, intervals.length)) * 15);
  if (line.length < 4) heuristicScore -= 20;
  if (density >= 0.25 && density <= 4) heuristicScore += 5;

  return {
    noteCount: line.length,
    lowMidi: low,
    highMidi: high,
    lowNote: midiToNoteName(low),
    highNote: midiToNoteName(high),
    rangeSemitones: high - low,
    averageMidi: round(averageMidi, 2),
    startTick,
    endTick,
    startBeat: round(startTick / ppqn, 6),
    durationBeats: round(durationBeats, 6),
    stepwiseRatio: round(stepwiseCount / Math.max(1, intervals.length), 3),
    sourceMonophonic: sourceMaxOverlap <= 1,
    sourceMaxOverlap,
    program,
    programName,
    heuristicScore,
  };
}

export function extractMelodyCandidates(parsedMidi) {
  const { ppqn, tracks } = parsedMidi;
  const candidates = [];
  let skippedDrumNotes = 0;
  let melodicStreams = 0;
  const onsetTolerance = Math.max(1, Math.floor(ppqn / 32));

  for (const track of tracks) {
    const byChannel = new Map();
    for (const note of track.notes) {
      if (note.channel === 9) {
        skippedDrumNotes += 1;
        continue;
      }
      if (!byChannel.has(note.channel)) byChannel.set(note.channel, []);
      byChannel.get(note.channel).push(note);
    }

    for (const channel of [...byChannel.keys()].sort((a, b) => a - b)) {
      const notes = byChannel.get(channel);
      if (notes.length === 0) continue;
      melodicStreams += 1;
      const sorted = [...notes].sort(
        (a, b) => a.startTick - b.startTick || a.pitch - b.pitch || a.endTick - b.endTick,
      );
      const maxOverlap = computeMaxOverlap(sorted);
      const stream = {
        trackIndex: track.index,
        trackName: track.name,
        instrumentName: track.instrumentName,
        channel,
      };

      const lines = [];
      if (maxOverlap <= 1) {
        lines.push({ role: 'line', notes: sorted });
      } else {
        const top = pickLine(sorted, 'top', onsetTolerance);
        const bottom = pickLine(sorted, 'bottom', onsetTolerance);
        lines.push({ role: 'top', notes: top });
        if (top.length === bottom.length && sameLine(top, bottom)) {
          // Both voices coincide; keep one candidate.
        } else {
          lines.push({ role: 'bottom', notes: bottom });
        }
      }

      for (const { role, notes: lineNotes } of lines) {
        if (lineNotes.length === 0) continue;
        const stats = buildStats(lineNotes, stream, maxOverlap, role, ppqn);
        const candidateNotes = lineNotes.map((note) => ({
          startTick: note.startTick,
          durationTicks: note.endTick - note.startTick,
          startBeat: round(note.startTick / ppqn, 6),
          durationBeats: round((note.endTick - note.startTick) / ppqn, 6),
          pitch: note.pitch,
          note: midiToNoteName(note.pitch),
          velocity: note.velocity,
        }));
        candidates.push({
          id: `c${candidates.length + 1}`,
          trackNumber: track.index + 1,
          channel: channel + 1,
          role,
          trackName: track.name,
          instrumentName: track.instrumentName,
          ...stats,
          notes: candidateNotes,
        });
      }
    }
  }

  candidates.sort((a, b) => b.heuristicScore - a.heuristicScore || a.trackNumber - b.trackNumber || a.channel - b.channel || a.id.localeCompare(b.id, undefined, { numeric: true }));

  return {
    ...parsedMidi,
    skippedDrumNotes,
    melodicStreams,
    candidates,
  };
}

export function formatBeat(value) {
  if (Number.isInteger(value)) return String(value);
  return String(round(value, 4));
}

export function candidatePreview(candidate, count = 12) {
  return candidate.notes
    .slice(0, count)
    .map((note) => `${note.note}(${formatBeat(note.durationBeats)})`)
    .join(' ');
}
