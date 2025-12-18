import { getQuestions, getAvailableFiles } from '@/lib/data';
import ExamContainer from '@/components/ExamContainer';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function Home({ searchParams }: PageProps) {
  const filename = typeof searchParams.file === 'string' ? searchParams.file : 'data.csv';
  const questions = await getQuestions(filename);
  const files = await getAvailableFiles();

  return (
    <main>
      <ExamContainer questions={questions} files={files} currentFile={filename} />
    </main>
  );
}
