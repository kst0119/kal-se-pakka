import React, { useState, useEffect } from 'react';
import {
  Edit3,
  BookOpen,
  FolderGit2,
  GraduationCap,
  User,
  MoreHorizontal,
} from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import { toLocalDateTimeInputValue, localDateTimeToISO } from '../../utils/dateUtils';
import Button from './Button';
import Modal from './Modal';
import { FormField, getInputClasses } from './FormControls';

const EditTaskModal = () => {
  const { editModalTask, setEditModalTask, updateTask, tasks } = useTask();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Assignment',
    deadline: '',
    importance: 'Medium',
    duration: 2.0,
    status: 'Pending',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state when editModalTask changes
  useEffect(() => {
    if (editModalTask) {
      setFormData({
        title: editModalTask.title || '',
        description: editModalTask.description || '',
        category: editModalTask.category || 'Assignment',
        deadline: editModalTask.deadline ? toLocalDateTimeInputValue(editModalTask.deadline) : '',
        importance: editModalTask.importance || 'Medium',
        duration: editModalTask.duration !== undefined ? editModalTask.duration : 2.0,
        status: editModalTask.status || 'Pending',
        notes: editModalTask.notes || '',
      });
      setErrors({});
    }
  }, [editModalTask]);

  const categories = [
    { id: 'Assignment', label: 'Assignment', icon: BookOpen },
    { id: 'Project', label: 'Project', icon: FolderGit2 },
    { id: 'Exam', label: 'Exam', icon: GraduationCap },
    { id: 'Personal', label: 'Personal', icon: User },
    { id: 'Other', label: 'Other', icon: MoreHorizontal },
  ];

  const importanceLevels = [
    { id: 'Low', label: 'Low', color: 'border-lime-500/50 text-lime-800 dark:text-lime-300 bg-lime-500/15' },
    { id: 'Medium', label: 'Medium', color: 'border-amber-500/50 text-amber-800 dark:text-amber-300 bg-amber-500/15' },
    { id: 'High', label: 'High', color: 'border-coral-500/50 text-coral-600 dark:text-coral-300 bg-coral-500/15' },
  ];

  const statuses = ['Pending', 'In Progress', 'Completed', 'Overdue'];

  const validate = () => {
    const newErrors = {};
    const trimmedTitle = formData.title.trim();

    if (!trimmedTitle) {
      newErrors.title = 'Task title is mandatory';
    } else if (trimmedTitle.length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (editModalTask) {
      // Duplicate title check (excluding current task being edited)
      const duplicate = tasks.find(
        (t) =>
          t.id !== editModalTask.id &&
          t.status !== 'Completed' &&
          t.title.trim().toLowerCase() === trimmedTitle.toLowerCase()
      );
      if (duplicate) {
        newErrors.title = 'Another pending task with this title already exists';
      }
    }

    if (!formData.deadline) {
      newErrors.deadline = 'A valid deadline date and time is required';
    } else {
      const d = new Date(formData.deadline);
      if (isNaN(d.getTime())) {
        newErrors.deadline = 'Invalid date format';
      }
    }

    const durationNum = parseFloat(formData.duration);
    if (isNaN(durationNum) || durationNum <= 0) {
      newErrors.duration = 'Estimated duration must be greater than 0 hours';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editModalTask || !validate()) return;

    setIsSubmitting(true);

    await updateTask(editModalTask.id, {
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      deadline: localDateTimeToISO(formData.deadline),
      importance: formData.importance,
      duration: parseFloat(formData.duration),
      status: formData.status,
      notes: formData.notes.trim(),
    });

    setIsSubmitting(false);
    setEditModalTask(null);
  };

  return (
    <Modal
      isOpen={Boolean(editModalTask)}
      onClose={() => setEditModalTask(null)}
      title="Edit Task Details"
      subtitle="Updates recalculate Max Heap priority automatically"
      icon={Edit3}
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
        <FormField label="Task Title" htmlFor="edit-task-title" required error={errors.title}>
          <input
            id="edit-task-title"
            type="text"
            value={formData.title}
            onChange={(e) => {
              setFormData({ ...formData, title: e.target.value });
              if (errors.title) setErrors({ ...errors, title: null });
            }}
            className={getInputClasses({
              hasError: Boolean(errors.title),
              className: 'px-3.5 py-2.5 text-sm font-medium',
            })}
          />
        </FormField>

        <FormField label="Description" htmlFor="edit-task-description">
          <textarea
            id="edit-task-description"
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className={getInputClasses({ className: 'px-3.5 py-2 text-sm font-medium' })}
          />
        </FormField>

        <FormField label="Category">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = formData.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat.id })}
                  className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 ${
                    isSelected
                      ? 'border-coral-500 bg-coral-500/15 text-coral-600 dark:text-coral-300 shadow-sm font-bold'
                      : 'border-cream-300 dark:border-charcoal-700 bg-white/80 dark:bg-charcoal-800/60 text-charcoal-600 dark:text-charcoal-400 hover:border-coral-500/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mb-1" />
                  <span className="text-[11px] font-semibold">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Deadline" htmlFor="edit-task-deadline" required error={errors.deadline}>
            <input
              id="edit-task-deadline"
              type="datetime-local"
              value={formData.deadline}
              onChange={(e) => {
                setFormData({ ...formData, deadline: e.target.value });
                if (errors.deadline) setErrors({ ...errors, deadline: null });
              }}
              className={getInputClasses({
                hasError: Boolean(errors.deadline),
                className: 'px-3 py-2 text-xs font-mono',
              })}
            />
          </FormField>

          <FormField
            label="Duration (Hours)"
            htmlFor="edit-task-duration"
            required
            error={errors.duration}
          >
            <input
              id="edit-task-duration"
              type="number"
              step="0.5"
              min="0.25"
              max="40"
              value={formData.duration}
              onChange={(e) => {
                setFormData({ ...formData, duration: e.target.value });
                if (errors.duration) setErrors({ ...errors, duration: null });
              }}
              className={getInputClasses({
                hasError: Boolean(errors.duration),
                className: 'px-3 py-2 text-xs font-mono',
              })}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Importance Level">
            <div className="flex gap-2">
              {importanceLevels.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, importance: lvl.id })}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold border transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 ${
                    formData.importance === lvl.id
                      ? `${lvl.color} ring-1 ring-current`
                      : 'border-cream-300 dark:border-charcoal-700 bg-white/80 dark:bg-charcoal-800/60 text-charcoal-600 dark:text-charcoal-400 hover:border-coral-500/30'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Status" htmlFor="edit-task-status">
            <select
              id="edit-task-status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className={getInputClasses({ className: 'px-3 py-2 text-xs font-semibold cursor-pointer' })}
            >
              {statuses.map((st) => (
                <option key={st} value={st} className="bg-white dark:bg-charcoal-900">
                  {st}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Notes / Reminders" htmlFor="edit-task-notes">
          <input
            id="edit-task-notes"
            type="text"
            placeholder="e.g. Discuss with lab partner first"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className={getInputClasses({ className: 'px-3.5 py-2 text-xs font-medium' })}
          />
        </FormField>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-cream-200 dark:border-charcoal-750">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setEditModalTask(null)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={isSubmitting}
            loadingText="Saving..."
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditTaskModal;
