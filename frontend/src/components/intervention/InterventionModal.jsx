import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export const InterventionModal = ({
  isOpen,
  onClose,
  student,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('academic');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) return;
    setLoading(true);
    try {
      await onSubmit({
        student_id: student?.id,
        intervention_type: type,
        action_title: title,
        description: description,
        assigned_to: 'mentor',
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in-up">
      <div className="bg-white rounded-card border border-slate-200 shadow-modal max-w-lg w-full p-6 animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-headline-md">
              Create Structured Intervention
            </h3>
            <p className="text-xs text-slate-500 font-body-sm mt-0.5">
              Assign action plan for <span className="font-semibold text-slate-800">{student?.name}</span> ({student?.rollNumber || student?.roll_number})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Intervention Action Title"
            placeholder="e.g., Remedial Coding Lab Sessions"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              Intervention Category
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-button text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              <option value="academic">Academic Remediation (Tutoring / Backlog support)</option>
              <option value="attendance">Attendance Counseling & Monitoring</option>
              <option value="behavioral">LMS & Engagement Mentoring</option>
              <option value="financial">Fee Concession / Scholarship Relief</option>
              <option value="urgent">Emergency Faculty Meeting</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">
              Action Plan & Assigned Directives
            </label>
            <textarea
              rows={3}
              placeholder="Outline specific milestones, deadlines, and assigned faculty mentors..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 bg-white border border-slate-200 rounded-button text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" loading={loading}>
              <CheckCircle2 className="w-4 h-4 mr-1" /> Authorize Intervention
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterventionModal;
