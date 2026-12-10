import React from 'react';

const CATEGORY_STYLES = {
  General: 'bg-slate-100 text-slate-700 border-slate-200',
  Events: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Academic: 'bg-sky-50 text-sky-700 border-sky-200',
  Technical: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  Important: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CategoryBadge({ category }) {
  const classes = CATEGORY_STYLES[category] || CATEGORY_STYLES.General;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      {category}
    </span>
  );
}
