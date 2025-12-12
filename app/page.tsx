import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-10 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="w-full max-w-3xl">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h1 className="text-2xl font-semibold tracking-tight">
            Teacher ↔ Student Connections
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            A simple demo where a teacher generates an invite code and a student
            uses it to connect.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Link
              href="/teacher"
              className="group rounded-xl border border-zinc-200 bg-zinc-50 p-5 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
            >
              <div className="text-sm font-semibold">I’m a teacher</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Create an invite code and manage student connections.
              </div>
              <div className="mt-4 text-sm underline underline-offset-4">
                Open teacher dashboard
              </div>
            </Link>

            <Link
              href="/student"
              className="group rounded-xl border border-zinc-200 bg-zinc-50 p-5 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
            >
              <div className="text-sm font-semibold">I’m a student</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Enter a teacher invite code to connect.
              </div>
              <div className="mt-4 text-sm underline underline-offset-4">
                Open student view
              </div>
            </Link>
          </div>

          <div className="mt-6 text-xs text-zinc-500 dark:text-zinc-500">
            Data is stored in localStorage for this demo.
          </div>
        </div>
      </main>
    </div>
  );
}
