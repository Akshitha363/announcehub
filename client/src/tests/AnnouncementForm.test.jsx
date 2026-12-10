import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import AnnouncementForm from '../components/announcements/AnnouncementForm';

describe('AnnouncementForm', () => {
  it('shows validation errors for empty title, empty description, and invalid expiry date', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<AnnouncementForm onSubmit={handleSubmit} />);

    await user.click(screen.getByRole('button', { name: /Save Announcement/i }));

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.getByText('Description is required.')).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();

    // Fill title and description, then set expiry before publish date
    await user.type(screen.getByLabelText(/Announcement Title/i), 'System Maintenance');
    await user.type(
      screen.getByLabelText(/Description \/ Content/i),
      'Scheduled maintenance window for database upgrades.'
    );

    const publishInput = screen.getByLabelText(/Publication Date & Time/i);
    const expiryInput = screen.getByLabelText(/Expiry Date & Time/i);
    await user.clear(publishInput);
    await user.type(publishInput, '2026-12-10T12:00');
    await user.type(expiryInput, '2026-12-09T12:00');

    await user.click(screen.getByRole('button', { name: /Save Announcement/i }));

    expect(
      screen.getByText('Expiry date must be after the publication date.')
    ).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('submits valid announcement data cleanly', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<AnnouncementForm onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText(/Announcement Title/i), 'Annual Tech Summit');
    await user.type(
      screen.getByLabelText(/Description \/ Content/i),
      'Join us for engineering talks and live workshops across all tracks.'
    );

    await user.click(screen.getByRole('button', { name: /Save Announcement/i }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Annual Tech Summit',
        category: 'General',
        status: 'Draft',
      })
    );
  });
});
