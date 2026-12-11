"use client";

import { useEffect, useState } from "react";
import { UserCheck, X } from "lucide-react";

import { saveStudentProfile } from "@/lib/cbt/student-profile";
import {
  DEPARTMENTS,
  LEVELS,
  type DepartmentType,
  type LevelType,
  type StudentProfile,
} from "@/lib/cbt/types";

interface ProfileModalProps {
  open: boolean;
  initialProfile: StudentProfile;
  onClose: () => void;
  onSaved: (profile: StudentProfile) => void;
}

export default function ProfileModal({
  open,
  initialProfile,
  onClose,
  onSaved,
}: ProfileModalProps) {
  const [studentName, setStudentName] = useState(initialProfile.studentName);
  const [matricNo, setMatricNo] = useState(initialProfile.matricNo);
  const [department, setDepartment] = useState<DepartmentType>(initialProfile.department);
  const [level, setLevel] = useState<LevelType>(initialProfile.level);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setStudentName(initialProfile.studentName);
      setMatricNo(initialProfile.matricNo);
      setDepartment(initialProfile.department);
      setLevel(initialProfile.level);
      setError("");
    }
  }, [open, initialProfile]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName.trim().length < 2) {
      setError("Please enter your full or display name.");
      return;
    }
    if (matricNo.trim().length < 2) {
      setError("Please enter your Matric No. or student handle.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/cbt/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: studentName.trim(),
          matricNo: matricNo.trim().toUpperCase(),
          department,
          level,
        }),
      });
      const data = (await res.json()) as { student?: StudentProfile; error?: string };
      if (!res.ok || !data.student) {
        throw new Error(data.error || "Failed to save student record.");
      }

      const savedProfile: StudentProfile = {
        studentName: data.student.studentName,
        matricNo: data.student.matricNo,
        department: data.student.department,
        level: data.student.level,
      };
      saveStudentProfile(savedProfile);
      onSaved(savedProfile);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save student record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)" }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-base-content">Student Profile</h2>
              <p className="text-xs text-base-content/60">
                Saved to keep your CBT attempt records
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn btn-circle btn-ghost btn-sm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-base-content/70">
              Full Name
            </label>
            <input
              type="text"
              className="input input-bordered w-full h-11 text-base sm:text-sm"
              placeholder="e.g. Amina Yusuf"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-base-content/70">
              Matric No. / Handle
            </label>
            <input
              type="text"
              className="input input-bordered w-full h-11 text-base sm:text-sm uppercase"
              placeholder="e.g. 22/52HA014"
              value={matricNo}
              onChange={(e) => setMatricNo(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-base-content/70">
                Department
              </label>
              <select
                className="select select-bordered w-full h-11 text-base sm:text-sm"
                value={department}
                onChange={(e) => setDepartment(e.target.value as DepartmentType)}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-base-content/70">
                Level
              </label>
              <select
                className="select select-bordered w-full h-11 text-base sm:text-sm"
                value={level}
                onChange={(e) => setLevel(e.target.value as LevelType)}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l} Level
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error ? (
            <p className="rounded-xl bg-error/10 px-3 py-2 text-xs font-medium text-error">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost rounded-full min-h-11">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary rounded-full px-6 min-h-11"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
