import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CompanyQuestionsTable } from '@/components/CompanyQuestionsTable';
import { getAllCompanySlugs, getCompanyBySlug } from '@/lib/data';

export function generateStaticParams() {
  return getAllCompanySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = getCompanyBySlug(slug);
  if (!company) {
    return { title: 'Company not found | Company-wise DSA' };
  }
  return {
    title: `${company.name} DSA Questions (${company.total}) | Company-wise DSA`,
    description: `${company.total} LeetCode questions asked at ${company.name} ranked by frequency, with level, topics, and direct solve links.`,
  };
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = getCompanyBySlug(slug);
  if (!company) {
    notFound();
  }
  return <CompanyQuestionsTable company={company} />;
}
