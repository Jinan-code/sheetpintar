import { describe, it, expect, vi, beforeEach } from 'vitest';

const STORAGE_KEY = 'sheetpintar-progress-v1';
const IDENTITY_KEY = 'sheetpintar-identity-v1';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* ignore */
  }
}

function loadIdentity() {
  try {
    const raw = localStorage.getItem(IDENTITY_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return {
      name: String(obj.name || '').slice(0, 40),
      classCode: String(obj.classCode || '').slice(0, 20)
    };
  } catch {
    return { name: '', classCode: '' };
  }
}

function saveIdentity(identity) {
  try {
    localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  } catch {
    /* ignore */
  }
}

function identityLabel(identity) {
  if (identity.name && identity.classCode) return identity.name + ' \u00b7 Kelas ' + identity.classCode;
  if (identity.name) return identity.name;
  if (identity.classCode) return 'Kelas ' + identity.classCode;
  return '';
}

function topicStats(topic, progress) {
  let answered = 0;
  let correct = 0;
  topic.questions.forEach((q) => {
    const rec = progress[q.id];
    if (rec && rec.attempts > 0) {
      answered += 1;
      if (rec.correct) correct += 1;
    }
  });
  return { answered, correct, total: topic.questions.length };
}

function shuffle(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const MOCK_TOPICS = [
  {
    id: 'logika',
    name: 'Logika',
    questions: [
      { id: 'logika-1', answer: 'A' },
      { id: 'logika-2', answer: 'B' },
      { id: 'logika-3', answer: 'C' },
      { id: 'logika-4', answer: 'D' }
    ]
  },
  {
    id: 'flowchart',
    name: 'Flowchart',
    questions: [
      { id: 'flowchart-1', answer: 'A' },
      { id: 'flowchart-2', answer: 'B' },
      { id: 'flowchart-3', answer: 'C' },
      { id: 'flowchart-4', answer: 'D' }
    ]
  }
];

describe('core utils', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  it('esc escapes HTML special chars', () => {
    expect(esc('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(esc('a & b')).toBe('a &amp; b');
    expect(esc('"quoted"')).toBe('&quot;quoted&quot;');
    expect(esc("'single'")).toBe('&#39;single&#39;');
  });

  it('identityLabel formats name and class', () => {
    expect(identityLabel({ name: 'Sari', classCode: 'X-1' })).toBe('Sari \u00b7 Kelas X-1');
    expect(identityLabel({ name: 'Sari', classCode: '' })).toBe('Sari');
    expect(identityLabel({ name: '', classCode: 'X-1' })).toBe('Kelas X-1');
    expect(identityLabel({ name: '', classCode: '' })).toBe('');
  });

  it('topicStats counts answered and correct', () => {
    const topic = MOCK_TOPICS[0];
    const progress = {
      'logika-1': { attempts: 1, correct: true },
      'logika-2': { attempts: 1, correct: false },
      'logika-3': { attempts: 0, correct: false }
    };
    const stats = topicStats(topic, progress);
    expect(stats.answered).toBe(2);
    expect(stats.correct).toBe(1);
    expect(stats.total).toBe(4);
  });

  it('topicStats returns zero when no attempts', () => {
    const topic = MOCK_TOPICS[0];
    const stats = topicStats(topic, {});
    expect(stats.answered).toBe(0);
    expect(stats.correct).toBe(0);
  });

  it('shuffle returns same length array', () => {
    const arr = [1, 2, 3, 4, 5];
    const shuffled = shuffle(arr);
    expect(shuffled).toHaveLength(5);
    expect(shuffled.sort()).toEqual(arr);
  });

  it('shuffle does not mutate original', () => {
    const arr = [1, 2, 3];
    const shuffled = shuffle(arr);
    expect(arr).toEqual([1, 2, 3]);
  });

  it('loadProgress returns empty object when localStorage empty', () => {
    expect(loadProgress()).toEqual({});
  });

  it('saveProgress and loadProgress roundtrip', () => {
    const progress = { 'q1': { attempts: 1, correct: true } };
    saveProgress(progress);
    expect(loadProgress()).toEqual(progress);
  });

  it('loadIdentity returns defaults when empty', () => {
    expect(loadIdentity()).toEqual({ name: '', classCode: '' });
  });

  it('saveIdentity and loadIdentity roundtrip', () => {
    const identity = { name: 'Sari', classCode: 'X-1' };
    saveIdentity(identity);
    expect(loadIdentity()).toEqual(identity);
  });

  it('identity name/classCode truncated to max length', () => {
    const longName = 'a'.repeat(50);
    const longClass = 'b'.repeat(30);
    saveIdentity({ name: longName, classCode: longClass });
    const loaded = loadIdentity();
    expect(loaded.name.length).toBe(40);
    expect(loaded.classCode.length).toBe(20);
  });
});