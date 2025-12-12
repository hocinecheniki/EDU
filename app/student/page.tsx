"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTeacherStudentConnections } from "../lib/useTeacherStudentConnections";

export default function StudentPage() {
  const { state, connectStudent, teachersById } = useTeacherStudentConnections();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "error"; message: string }
    | { kind: "connected"; teacherId: string; studentName: string }
  >({ kind: "idle" });

  const availableTeachers = useMemo(() => state.teachers, [state.teachers]);

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">Student</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Enter a teacher’s invite code to connect.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 shadow-sm hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
          >
            Home
          </Link>
        </header>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const result = connectStudent({ name, code });

              if (!result.ok) {
                setStatus({ kind: "error", message: result.error });
                return;
              }

              setStatus({
                kind: "connected",
                teacherId: result.teacher.id,
                studentName: result.student.name,
              });

              setName("");
              setCode("");
            }}
          >
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="studentName">
                Your name
              </label>
              <input
                id="studentName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jordan"
                className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-600"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="inviteCode">
                Teacher invite code
              </label>
              <input
                id="inviteCode"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ABC123"
                className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm tracking-widest outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-600"
              />
            </div>

            <button
              type="submit"
              className="h-10 rounded-md bg-black px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              disabled={!name.trim() || !code.trim()}
            >
              Connect
            </button>

            {status.kind === "error" ? (
              <p className="text-sm text-red-700 dark:text-red-300">
                {status.message}
              </p>
            ) : null}

            {status.kind === "connected" ? (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900 dark:border-green-900/50 dark:bg-green-950/20 dark:text-green-200">
                Connected as <span className="font-semibold">{status.studentName}</span>
                {" "}to{" "}
                <span className="font-semibold">
                  {teachersById.get(status.teacherId)?.name ?? "Teacher"}
                </span>
                .
                <div className="mt-2">
                  <Link
                    href="/teacher"
                    className="underline underline-offset-2"
                  >
                    View teacher dashboard
                  </Link>
                </div>
              </div>
            ) : null}
          </form>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold">Available teachers (this browser)</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            For this demo, teachers and students are stored in localStorage.
          </p>

          {availableTeachers.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
              No teachers yet. Create one on the teacher page.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {availableTeachers.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{t.name}</span>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      Code: <span className="font-mono">{t.inviteCode}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCode(t.inviteCode)}
                    className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                  >
                    Use code
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4">
            <Link
              href="/teacher"
              className="text-sm underline underline-offset-2"
            >
              Go to teacher page
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
