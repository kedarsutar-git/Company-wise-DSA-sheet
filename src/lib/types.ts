export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface TopicCount {
  topic: string;
  count: number;
}

export interface CompanySummary {
  name: string;
  slug: string;
  total: number;
  recent: number;
  thirtyDays: number;
  easy: number;
  medium: number;
  hard: number;
  topTopics: TopicCount[];
  firstTitle: string;
}

export interface Question {
  rank: number;
  title: string;
  level: Difficulty;
  frequency: number;
  link: string;
  topics: string[];
  recent: boolean;
  thirtyDays: boolean;
  sixMonths: boolean;
}

export interface CompanyData extends CompanySummary {
  topics: TopicCount[];
  questions: Question[];
}

export interface DatasetMeta {
  companyCount: number;
  totalQuestionRows: number;
  uniqueQuestionCount: number;
  generatedAt: string;
}

export interface IndexPayload {
  meta: DatasetMeta;
  companies: CompanySummary[];
}
