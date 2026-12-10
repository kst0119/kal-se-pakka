import React, { useEffect, useState } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import Button from './Button';
import Modal from './Modal';
import { FormField, getInputClasses } from './FormControls';
import { formatDate } from '../../utils/dateUtils';

const PostponeModal = () => {
  const { postponeModalTask, setPostponeModalTask, postponeTask } = useTask();

  // Keep last task snapshot so closing exit animation renders cleanly
  const [cachedTask, setCachedTask] = useState(postponeModalTask);
  const [option, setOption] = useState('tomorrow');
  const [customDateTime, setCustomDateTime] = useState('');
  const [reason, setReason] = useState('Underestimated time required');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (postponeModalTask) {
      setCachedTask(postponeModalTask);
      setOption('tomorrow');
      setCustomDateTime('');
      setReason('Underestimated time required');
    }
  }, [postponeModalTask]);

  const reasonsList = [
    'Underestimated time required',
    'Got stuck on a DSA bug / logic issue',
    'Prioritized an urgent submission',
    'Procrastinated ("Kal Se Pakka" moment)',
    'Need to consult professor/peer',
  ];

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!postponeModalTask) return;

    setIsSubmitting(true);
    let newDate;
    const now = new Date();

    if (option === '3hours') {
      newDate = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    } else if (option === 'tomorrow') {
      newDate = new Date(now);
      newDate.setDate(now.getDate() + 1);
      newDate.setHours(20, 0, 0, 0);
    } else if (option === '3days') {
      newDate = new Date(now);
      newDate.setDate(now.getDate() + 3);
      newDate.setHours(20, 0, 0, 0);
    } else if (option === 'custom' && customDateTime) {
      newDate = new Date(customDateTime);
    } else {
      newDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }

    const isoString = newDate.toISOString().slice(0, 16);
    await postponeTask(postponeModalTask.id, isoString, reason);
    setIsSubmitting(false);
  };

  const displayTask = postponeModalTask || cachedTask;

  return (
    <Modal
      isOpen={Boolean(postponeModalTask)}
      onClose={() => setPostponeModalTask(null)}
      title="Postpone Task"
      subtitle='"Kal Se Pakka" – Reschedule with accountability'
      icon={Clock}
      iconClassName="bg-amber-500/15 text-amber-500 border-amber-500/25"
      maxWidthClass="max-w-lg"
    >
      {displayTask && (
        <form onSubmit={handleConfirm} className="p-6 space-y-5">
          {/* Target Task info */}
          <div className="bg-white dark:bg-charcoal-900 rounded-2xl p-4 border border-cream-300 dark:border-charcoal-700">
            <div className="text-[11px] font-bold text-charcoal-500 dark:text-charcoal-400 uppercase tracking-wider mb-1">
              Target Task
            </div>
            <div className="font-extrabold text-charcoal-950 dark:text-cream-100">
              {displayTask.title}
            </div>
            <div className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-1 flex items-center gap-1.5">
              <span>Current Deadline:</span>
              <span className="text-coral-600 dark:text-coral-400 font-mono font-bold">
                {formatDate(displayTask.deadline)}
              </span>
            </div>
          </div>

          {/* Quick options */}
          <FormField label="Select New Schedule">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'tomorrow', title: 'Tomorrow Night', desc: 'Kal Se Pakka! (8:00 PM)' },
                { id: '3hours', title: '+3 Hours', desc: 'Quick grace buffer' },
                { id: '3days', title: '+3 Days', desc: 'Weekend extension' },
                { id: 'custom', title: 'Custom Date & Time', desc: 'Specify exact moment' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOption(item.id)}
                  className={`p-3 rounded-xl text-left border transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 ${
                    option === item.id
                      ? 'border-coral-500 bg-coral-500/15 text-coral-600 dark:text-coral-300 shadow-sm ring-1 ring-coral-500'
                      : 'border-cream-300 dark:border-charcoal-700 bg-white/80 dark:bg-charcoal-800/60 text-charcoal-600 dark:text-charcoal-400 hover:border-coral-500/40'
                  }`}
                >
                  <div className="font-bold text-sm text-charcoal-900 dark:text-cream-100">
                    {item.title}
                  </div>
                  <div className="text-xs opacity-75">{item.desc}</div>
                </button>
              ))}
            </div>

            {option === 'custom' && (
              <div className="mt-3 animate-fade-in">
                <input
                  type="datetime-local"
                  required
                  value={customDateTime}
                  onChange={(e) => setCustomDateTime(e.target.value)}
                  className={getInputClasses({ className: 'px-3.5 py-2.5 text-sm font-mono' })}
                />
              </div>
            )}
          </FormField>

          {/* Reason selection */}
          <FormField label="Reason / Procrastination Cause" htmlFor="postpone-reason">
            <select
              id="postpone-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={getInputClasses({ className: 'px-3.5 py-2.5 text-sm font-medium cursor-pointer' })}
            >
              {reasonsList.map((r, i) => (
                <option key={i} value={r} className="bg-white dark:bg-charcoal-900">
                  {r}
                </option>
              ))}
            </select>
          </FormField>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-200 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" aria-hidden="true" />
            <span>
              Postponing logs an entry into your Procrastination History to track schedule slips.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-cream-200 dark:border-charcoal-750">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setPostponeModalTask(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSubmitting}
              loadingText="Rescheduling..."
            >
              Confirm Reschedule
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default PostponeModal;
