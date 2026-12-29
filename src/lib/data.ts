import fs from 'node:fs';
import path from 'node:path';
import type { CompanyData, IndexPayload } from './types';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');

let cachedIndex: IndexPayload | null = null;
const companyCache = new Map<string, CompanyData>();

export function getCompaniesIndex(): IndexPayload {
  if (cachedIndex) return cachedIndex;
  const filePath = path.join(DATA_DIR, 'companies-index.json');
  cachedIndex = JSON.parse(fs.readFileSync(filePath, 'utf8')) as IndexPayload;
  return cachedIndex;
}

export function getAllCompanySlugs(): string[] {
  return getCompaniesIndex().companies.map((c) => c.slug);
}

export function getCompanyBySlug(slug: string): CompanyData | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const cached = companyCache.get(slug);
  if (cached) return cached;

  const filePath = path.join(DATA_DIR, 'companies', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8')) as CompanyData;
  companyCache.set(slug, data);
  return data;
}
