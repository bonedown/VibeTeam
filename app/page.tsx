import { ValuationWidget } from '@/components/ValuationWidget';
import { DependencyWeb } from '@/components/DependencyWeb';

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col gap-8 w-full max-w-md">
        <ValuationWidget />
        <DependencyWeb />
      </div>
    </main>
  );
}
