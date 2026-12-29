import { CompanyDirectory } from '@/components/CompanyDirectory';
import { getCompaniesIndex } from '@/lib/data';

export default function HomePage() {
  const { meta, companies } = getCompaniesIndex();
  return <CompanyDirectory meta={meta} companies={companies} />;
}
