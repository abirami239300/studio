import { FdCalculator } from '@/components/fd-calculator';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <header className="mb-8 text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            FDCalc
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Calculate your Fixed Deposit maturity and interest earnings with ease.
          </p>
        </header>
        <FdCalculator />
        <footer className="mt-8 text-center text-sm text-muted-foreground">
          <p>A simple Fixed Deposit calculator.</p>
        </footer>
      </div>
    </main>
  );
}
