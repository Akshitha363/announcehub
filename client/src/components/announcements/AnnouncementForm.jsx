import React, { useState, useEffect } from 'react';
import { AlertCircle, Calendar, Clock, Save, Send } from 'lucide-react';
import {
  CATEGORIES,
  EDITABLE_STATUSES,
  validateAnnouncementForm,
} from '../../utils/validation';
import {
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from '../../utils/dateUtils';

export default function AnnouncementForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel = 'Save Announcement',
  serverErrors = {},
}) {
  const [form, setForm] = useState(() => ({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || 'General',
    status:
      initialValues?.status && EDITABLE_STATUSES.includes(initialValues.status)
        ? initialValues.status
        : 'Draft',
    publishDateLocal: toDateTimeLocalValue(
      initialValues?.publish_date || new Date().toISOString()
    ),
    expiryDateLocal: initialValues?.expiry_date
      ? toDateTimeLocalValue(initialValues.expiry_date)
      : '',
  }));

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'status' && value === 'Published') {
        const currentPubMs = Date.parse(fromDateTimeLocalValue(prev.publishDateLocal) || '');
        if (Number.isNaN(currentPubMs) || currentPubMs > Date.now() + 60 * 1000) {
          next.publishDateLocal = toDateTimeLocalValue(new Date().toISOString());
        }
      }
      if (field === 'status' && value === 'Scheduled') {
        const currentPubMs = Date.parse(fromDateTimeLocalValue(prev.publishDateLocal) || '');
        if (Number.isNaN(currentPubMs) || currentPubMs <= Date.now()) {
          const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
          next.publishDateLocal = toDateTimeLocalValue(tomorrow.toISOString());
        }
      }
      return next;
    });

    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const buildPayload = (overrideStatus = null) => {
    const statusToUse = overrideStatus || form.status;
    let publishIso = fromDateTimeLocalValue(form.publishDateLocal);

    if (overrideStatus === 'Published') {
      publishIso = new Date().toISOString();
    }

    const expiryIso = form.expiryDateLocal
      ? fromDateTimeLocalValue(form.expiryDateLocal)
      : null;

    return {
      title: form.title,
      description: form.description,
      category: form.category,
      status: statusToUse,
      publish_date: publishIso,
      expiry_date: expiryIso,
    };
  };

  const submitWithStatus = (overrideStatus = null) => {
    const payload = buildPayload(overrideStatus);
    const validationErrors = validateAnnouncementForm(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    onSubmit(payload);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitWithStatus(null);
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 transition focus:ring-2 focus:outline-none ${
      errors[field]
        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-300 bg-white focus:border-blue-500 focus:ring-blue-500/20'
    }`;

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div>
        <label
          htmlFor="title"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Announcement Title <span className="text-rose-600">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={150}
          value={form.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="e.g., Q4 Maintenance Window & API Upgrade Schedule"
          className={inputClass('title')}
          aria-invalid={Boolean(errors.title)}
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {errors.title ? (
            <p className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.title}
            </p>
          ) : (
            <span className="text-xs text-slate-400">
              Concise, descriptive headline (3–150 characters)
            </span>
          )}
          <span className="text-xs text-slate-400">{form.title.trim().length}/150</span>
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Description / Content <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={6}
          maxLength={5000}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Provide complete details, affected systems, timelines, and action items..."
          className={inputClass('description')}
          aria-invalid={Boolean(errors.description)}
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {errors.description ? (
            <p className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.description}
            </p>
          ) : (
            <span className="text-xs text-slate-400">
              Minimum 10 characters; HTML tags are sanitized automatically
            </span>
          )}
          <span className="text-xs text-slate-400">
            {form.description.trim().length}/5000
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="category"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className={inputClass('category')}
            aria-invalid={Boolean(errors.category)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="status"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Publication Status <span className="text-rose-600">*</span>
          </label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className={inputClass('status')}
            aria-invalid={Boolean(errors.status)}
          >
            <option value="Draft">Draft (Internal Only)</option>
            <option value="Scheduled">Scheduled (Future Date)</option>
            <option value="Published">Published (Live Immediately)</option>
          </select>
          {errors.status && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.status}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="publish_date"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <Calendar className="h-4 w-4 text-slate-500" />
            Publication Date & Time <span className="text-rose-600">*</span>
          </label>
          <input
            id="publish_date"
            name="publish_date"
            type="datetime-local"
            value={form.publishDateLocal}
            onChange={(e) => handleChange('publishDateLocal', e.target.value)}
            className={inputClass('publish_date')}
            aria-invalid={Boolean(errors.publish_date)}
          />
          {errors.publish_date ? (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.publish_date}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Only announcements whose publication date has arrived appear on the public portal.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="expiry_date"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <Clock className="h-4 w-4 text-slate-500" />
            Expiry Date & Time <span className="text-xs font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            id="expiry_date"
            name="expiry_date"
            type="datetime-local"
            value={form.expiryDateLocal}
            onChange={(e) => handleChange('expiryDateLocal', e.target.value)}
            className={inputClass('expiry_date')}
            aria-invalid={Boolean(errors.expiry_date)}
          />
          {errors.expiry_date ? (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.expiry_date}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Leave blank if the announcement does not expire automatically.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        {form.status !== 'Published' && (
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitWithStatus('Published')}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Save & Publish Now
          </button>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
