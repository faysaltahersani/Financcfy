"use client";

import { useId, useState } from "react";
import { ChevronDown, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Pill from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";
import { useProjectsStore, type Project } from "@/components/projects/data";

function formatToday() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function AddProjectModal({
  initial,
  onCancel,
  onSave,
}: {
  initial?: Project;
  onCancel: () => void;
  onSave: (project: Project) => void;
}) {
  const isEdit = Boolean(initial);
  const nameId = useId();
  const startDateId = useId();
  const descriptionId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [startDate, setStartDate] = useState("");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [touched, setTouched] = useState(false);

  const handleSave = () => {
    if (!name.trim()) {
      setTouched(true);
      return;
    }
    onSave({
      name: name.trim(),
      startDate: startDate || initial?.startDate || formatToday(),
      createdAt: initial?.createdAt ?? formatToday(),
      active,
      description: description || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit project" : "Add new project"}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 px-6 py-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={nameId} className="text-sm text-slate-700">
              Name<span className="text-rose-500">*</span>
            </label>
            <input
              id={nameId}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className={`h-10 rounded-md border bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-600 ${
                touched && !name.trim() ? "border-rose-400" : "border-gray-300 focus:border-brand-600"
              }`}
            />
            {touched && !name.trim() && <p className="text-xs text-rose-500">Name is required.</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={startDateId} className="text-sm text-slate-700">
              Start date
            </label>
            <input
              id={startDateId}
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Start date"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </div>

          <div className="col-span-2 flex flex-col gap-1.5">
            <label htmlFor={descriptionId} className="text-sm text-slate-700">
              Description
            </label>
            <textarea
              id={descriptionId}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write down description for the project"
              rows={4}
              className="resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </div>

          <div className="col-span-2 flex items-center gap-3">
            <span className="text-sm text-slate-700">Project status</span>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => setActive((v) => !v)}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                active ? "bg-brand-700" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                  active ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { items: projects, setItems: setProjects } = useProjectsStore();
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const visible = projects
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortAsc ? 1 : -1) * a.name.localeCompare(b.name));

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(visible, 10);

  const handleSave = (project: Project, originalName?: string) => {
    setProjects((prev) => {
      const key = originalName ?? project.name;
      const exists = prev.some((p) => p.name === key);
      return exists ? prev.map((p) => (p.name === key ? project : p)) : [project, ...prev];
    });
    setShowAddModal(false);
    setEditingProject(null);
  };

  const handleDelete = () => {
    if (!deletingProject) return;
    setProjects((prev) => prev.filter((p) => p.name !== deletingProject.name));
    setDeletingProject(null);
  };

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-700">Projects</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="h-10 w-56 rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            <Plus className="h-4 w-4" />
            Add project
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                <button
                  type="button"
                  onClick={() => setSortAsc((v) => !v)}
                  className="inline-flex items-center gap-1 hover:text-brand-700"
                >
                  Name
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${sortAsc ? "" : "rotate-180"}`} />
                </button>
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Start date</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Created at</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((project) => (
              <tr key={project.name} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => setEditingProject(project)}
                    className="text-brand-700 hover:underline"
                  >
                    {project.name}
                  </button>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{project.startDate}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{project.createdAt}</td>
                <td className="px-4 py-3">
                  <Pill tone={project.active ? "success" : "neutral"}>
                    {project.active ? "Active" : "Inactive"}
                  </Pill>
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditingProject(project) },
                      {
                        label: "Delete",
                        icon: Trash2,
                        tone: "danger",
                        onClick: () => setDeletingProject(project),
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                  No projects match &ldquo;{search}&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
        <span>{rangeLabel}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canPrev}
            onClick={prev}
            className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
          >
            Prev
          </button>
          <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
          <button
            type="button"
            disabled={!canNext}
            onClick={next}
            className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
          >
            Next
          </button>
        </div>
      </div>

      {showAddModal && <AddProjectModal onCancel={() => setShowAddModal(false)} onSave={(p) => handleSave(p)} />}

      {editingProject && (
        <AddProjectModal
          initial={editingProject}
          onCancel={() => setEditingProject(null)}
          onSave={(p) => handleSave(p, editingProject.name)}
        />
      )}

      {deletingProject && (
        <ConfirmDialog
          title={`Delete ${deletingProject.name}?`}
          message="This will permanently remove this project. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeletingProject(null)}
        />
      )}
    </div>
  );
}
