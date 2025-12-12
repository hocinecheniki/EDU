"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type Teacher = {
  id: string;
  name: string;
  inviteCode: string;
  studentIds: string[];
  createdAt: number;
};

export type Student = {
  id: string;
  name: string;
  teacherId: string | null;
  connectedAt: number | null;
  createdAt: number;
};

export type TeacherStudentState = {
  teachers: Teacher[];
  students: Student[];
};

const STORAGE_KEY = "teacher-student-connections/v1";
const CHANGE_EVENT = "teacher-student-connections:change";

const defaultState: TeacherStudentState = {
  teachers: [],
  students: [],
};

function generateId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function generateInviteCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function safeParseState(raw: string | null): TeacherStudentState {
  if (!raw) return defaultState;

  try {
    const parsed = JSON.parse(raw) as TeacherStudentState;

    if (!parsed || typeof parsed !== "object") return defaultState;

    return {
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
    };
  } catch {
    return defaultState;
  }
}

function readState(): TeacherStudentState {
  if (typeof window === "undefined") return defaultState;
  return safeParseState(window.localStorage.getItem(STORAGE_KEY));
}

function emitChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function writeState(state: TeacherStudentState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  emitChange();
}

function updateState(
  updater: (prev: TeacherStudentState) => TeacherStudentState,
): TeacherStudentState {
  if (typeof window === "undefined") return defaultState;

  const prev = readState();
  const next = updater(prev);
  writeState(next);
  return next;
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onStoreChange();
  };

  const onCustom = () => onStoreChange();

  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onCustom);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onCustom);
  };
}

export function useTeacherStudentConnections() {
  const state = useSyncExternalStore(subscribe, readState, () => defaultState);

  const teachersById = useMemo(() => {
    const map = new Map<string, Teacher>();
    for (const teacher of state.teachers) map.set(teacher.id, teacher);
    return map;
  }, [state.teachers]);

  const studentsById = useMemo(() => {
    const map = new Map<string, Student>();
    for (const student of state.students) map.set(student.id, student);
    return map;
  }, [state.students]);

  const refresh = useCallback(() => {
    emitChange();
  }, []);

  const createTeacher = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    updateState((prev) => ({
      ...prev,
      teachers: [
        {
          id: generateId(),
          name: trimmed,
          inviteCode: generateInviteCode(),
          studentIds: [],
          createdAt: Date.now(),
        },
        ...prev.teachers,
      ],
    }));
  }, []);

  const regenerateInviteCode = useCallback((teacherId: string) => {
    updateState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((teacher) =>
        teacher.id === teacherId
          ? { ...teacher, inviteCode: generateInviteCode() }
          : teacher,
      ),
    }));
  }, []);

  const connectStudent = useCallback((params: { name: string; code: string }) => {
    const name = params.name.trim();
    const code = params.code.trim().toUpperCase();

    if (!name || !code) {
      return { ok: false as const, error: "Missing name or invite code." };
    }

    let createdStudentId: string | null = null;

    const next = updateState((prev) => {
      const teacher = prev.teachers.find((t) => t.inviteCode === code);
      if (!teacher) return prev;

      const studentId = generateId();
      createdStudentId = studentId;

      return {
        ...prev,
        teachers: prev.teachers.map((t) =>
          t.id === teacher.id
            ? {
                ...t,
                studentIds: Array.from(new Set([studentId, ...t.studentIds])),
              }
            : t,
        ),
        students: [
          {
            id: studentId,
            name,
            teacherId: teacher.id,
            connectedAt: Date.now(),
            createdAt: Date.now(),
          },
          ...prev.students,
        ],
      };
    });

    const teacher = next.teachers.find((t) => t.inviteCode === code);
    const student = createdStudentId
      ? next.students.find((s) => s.id === createdStudentId)
      : undefined;

    if (!teacher || !student) {
      return { ok: false as const, error: "Invite code not found." };
    }

    return { ok: true as const, teacher, student };
  }, []);

  const disconnectStudent = useCallback((studentId: string) => {
    updateState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      if (!student || !student.teacherId) return prev;

      return {
        ...prev,
        teachers: prev.teachers.map((t) =>
          t.id === student.teacherId
            ? { ...t, studentIds: t.studentIds.filter((id) => id !== studentId) }
            : t,
        ),
        students: prev.students.map((s) =>
          s.id === studentId
            ? { ...s, teacherId: null, connectedAt: null }
            : s,
        ),
      };
    });
  }, []);

  const resetAll = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(STORAGE_KEY);
    emitChange();
  }, []);

  return {
    state,
    teachersById,
    studentsById,
    refresh,
    createTeacher,
    regenerateInviteCode,
    connectStudent,
    disconnectStudent,
    resetAll,
  };
}
