import fs from 'node:fs';
import path from 'node:path';

const SOURCE_DIR = process.env.DSA_SOURCE_DIR || 'D:\\company-wise-dsa-data';
const OUT_DIR = path.resolve(process.cwd(), 'src', 'data');
const COMPANIES_OUT_DIR = path.join(OUT_DIR, 'companies');

/** RFC-4180 aware CSV parser */
function parseCsv(content) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  // Strip UTF-8 BOM if present
  if (content.charCodeAt(0) === 0xfeff) {
    content = content.slice(1);
  }

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (inQuotes) {
      if (ch === '"') {
        if (content[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (content[i + 1] === '\n') i++;
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else if (ch === '\n') {
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    if (cols.length === 0) continue;
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = (cols[j] ?? '').trim();
    }
    out.push(obj);
  }
  return out;
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'company';
}

function normalizeLevel(raw) {
  const upper = (raw || '').toUpperCase();
  if (upper === 'EASY') return 'Easy';
  if (upper === 'HARD') return 'Hard';
  return 'Medium';
}

function normalizeLink(raw) {
  return (raw || '').trim().replace(/\/+$/, '');
}

function readCsvFile(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return parseCsv(fs.readFileSync(filePath, 'utf8'));
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source directory not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  fs.rmSync(COMPANIES_OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(COMPANIES_OUT_DIR, { recursive: true });

  const entries = fs.readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  const usedSlugs = new Set();
  const index = [];
  const globalUniqueLinks = new Set();
  let totalRows = 0;

  for (const name of entries) {
    const dir = path.join(SOURCE_DIR, name);
    const allRows = readCsvFile(path.join(dir, '5. All.csv'));
    if (allRows.length === 0) continue;

    const thirtyRows = readCsvFile(path.join(dir, '1. Thirty Days.csv'));
    const threeRows = readCsvFile(path.join(dir, '2. Three Months.csv'));
    const sixRows = readCsvFile(path.join(dir, '3. Six Months.csv'));

    const thirtySet = new Set(thirtyRows.map((r) => normalizeLink(r.Link)).filter(Boolean));
    const threeSet = new Set(threeRows.map((r) => normalizeLink(r.Link)).filter(Boolean));
    const sixSet = new Set(sixRows.map((r) => normalizeLink(r.Link)).filter(Boolean));

    const seenLinks = new Set();
    const rawQuestions = [];

    for (const r of allRows) {
      const title = (r.Title || '').trim();
      const link = normalizeLink(r.Link);
      if (!title || !link) continue;
      if (seenLinks.has(link)) continue;
      seenLinks.add(link);

      const level = normalizeLevel(r.Difficulty);
      const freqNum = Number.parseFloat(r.Frequency || '0');
      const frequency = Number.isFinite(freqNum) ? Math.round(freqNum * 10) / 10 : 0;
      const topics = (r.Topics || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const recent = threeSet.has(link) || thirtySet.has(link);
      const in30 = thirtySet.has(link);
      const in6 = sixSet.has(link) || recent;

      rawQuestions.push({
        title,
        level,
        frequency,
        link,
        topics,
        recent,
        thirtyDays: in30,
        sixMonths: in6,
      });

      globalUniqueLinks.add(link);
    }

    if (rawQuestions.length === 0) continue;

    rawQuestions.sort((a, b) => {
      if (b.frequency !== a.frequency) return b.frequency - a.frequency;
      return a.title.localeCompare(b.title);
    });

    let easy = 0;
    let medium = 0;
    let hard = 0;
    let recentCount = 0;
    let thirtyCount = 0;
    const topicCounts = new Map();

    const questions = rawQuestions.map((q, idx) => {
      if (q.level === 'Easy') easy++;
      else if (q.level === 'Hard') hard++;
      else medium++;
      if (q.recent) recentCount++;
      if (q.thirtyDays) thirtyCount++;
      for (const t of q.topics) {
        topicCounts.set(t, (topicCounts.get(t) || 0) + 1);
      }
      return {
        rank: idx + 1,
        title: q.title,
        level: q.level,
        frequency: q.frequency,
        link: q.link,
        topics: q.topics,
        recent: q.recent,
        thirtyDays: q.thirtyDays,
        sixMonths: q.sixMonths,
      };
    });

    const topTopics = Array.from(topicCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([topic, count]) => ({ topic, count }));

    let slug = slugify(name);
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${slugify(name)}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const summary = {
      name,
      slug,
      total: questions.length,
      recent: recentCount,
      thirtyDays: thirtyCount,
      easy,
      medium,
      hard,
      topTopics: topTopics.slice(0, 5),
      firstTitle: questions[0]?.title || '',
    };

    const companyPayload = {
      ...summary,
      topics: topTopics,
      questions,
    };

    fs.writeFileSync(
      path.join(COMPANIES_OUT_DIR, `${slug}.json`),
      JSON.stringify(companyPayload)
    );

    index.push(summary);
    totalRows += questions.length;
  }

  index.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));

  const meta = {
    companyCount: index.length,
    totalQuestionRows: totalRows,
    uniqueQuestionCount: globalUniqueLinks.size,
    generatedAt: new Date().toISOString().slice(0, 10),
  };

  fs.writeFileSync(
    path.join(OUT_DIR, 'companies-index.json'),
    JSON.stringify({ meta, companies: index })
  );

  // Also emit a tiny slug map for dynamic lookup fallback if needed
  console.log(
    `Done! Companies: ${meta.companyCount}, Total entries: ${meta.totalQuestionRows}, Unique LeetCode problems: ${meta.uniqueQuestionCount}`
  );
}

main();
