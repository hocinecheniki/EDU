"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  type Student,
  useTeacherStudentConnections,
} from "../lib/useTeacherStudentConnections";

export default function TeacherPage() {
  const {
    state,
    teachersById,
    studentsById,
    createTeacher,
    regenerateInviteCode,
    disconnectStudent,
    resetAll,
  } = useTeacherStudentConnections();

  const [newTeacherName, setNewTeacherName] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const effectiveTeacherId =
    selectedTeacherId && teachersById.has(selectedTeacherId)
      ? selectedTeacherId
      : (state.teachers[0]?.id ?? null);

  const selectedTeacher = effectiveTeacherId
    ? teachersById.get(effectiveTeacherId)
    : undefined;

  const connectedStudents = useMemo(() => {
    if (!selectedTeacher) return [];

    return selectedTeacher.studentIds
      .map((id) => studentsById.get(id))
      .filter((s): s is Student => Boolean(s));
  }, [selectedTeacher, studentsById]);

  async function copyInviteCode() {
    if (!selectedTeacher) return;

    try {
      await navigator.clipboard.writeText(selectedTeacher.inviteCode);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Could not copy.");
    } finally {
      window.setTimeout(() => setCopyStatus(null), 1500);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">Teacher</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Create an invite code and see which students have connected.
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
          <div className="flex flex-col gap-4">
            <div className="flex items-end gap-3">
              <div className="flex w-full flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="teacherName">
                  New teacher name
                </label>
                <input
                  id="teacherName"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  placeholder="e.g. Ms. Rivera"
                  className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-600"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  createTeacher(newTeacherName);
                  setNewTeacherName("");
                }}
                className="h-10 rounded-md bg-black px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                disabled={!newTeacherName.trim()}
              >
                Create
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium" htmlFor="teacherSelect">
                Selected teacher
              </label>
              <select
                id="teacherSelect"
                value={effectiveTeacherId ?? ""}
                onChange={(e) => setSelectedTeacherId(e.target.value || null)}
                className="h-10 rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-600"
              >
                {state.teachers.length === 0 ? (
                  <option value="">No teachers yet</option>
                ) : null}
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedTeacher ? (
              <div className="mt-2 flex flex-col gap-4">
                <div className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-black">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">
                        Invite code
                      </span>
                      <span className="text-lg font-semibold tracking-widest">
                        {selectedTeacher.inviteCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={copyInviteCode}
                        className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => regenerateInviteCode(selectedTeacher.id)}
                        className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                      >
                        Regenerate
                      </button>
                    </div>
                  </div>
                  {copyStatus ? (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {copyStatus}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-3">
                  <h2 className="text-sm font-semibold">Connected students</h2>
                  {connectedStudents.length === 0 ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      No students connected yet.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {connectedStudents.map((student) => (
                        <li
                          key={student.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">
                              {student.name}
                            </span>
                            <span className="text-xs text-zinc-600 dark:text-zinc-400">
                              Connected{" "}
                              {student.connectedAt
                                ? new Date(student.connectedAt).toLocaleString()
                                : "—"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => disconnectStudent(student.id)}
                            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                          >
                            Disconnect
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Create a teacher to get started.
              </p>
            )}
          </div>
        </section>

        <section className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold">Demo reset</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Clears all teachers, students, and connections in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm text-red-700 shadow-sm hover:bg-red-50 dark:border-red-900/50 dark:bg-zinc-950 dark:text-red-300 dark:hover:bg-red-950/30"
          >
            Reset
          </button>
        </section>
      </div>
    </div>
  );
}
