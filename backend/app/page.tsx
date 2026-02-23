export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 font-sans">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Backend is running</h1>
        <p className="text-sm text-zinc-600">
          Health check endpoint:{' '}
          <a className="font-medium underline" href="/api/health">
            /api/health
          </a>
        </p>
      </div>

      <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-800">
        {`Try:
curl http://localhost:3001/api/health
`}
      </pre>
    </main>
  );
}
