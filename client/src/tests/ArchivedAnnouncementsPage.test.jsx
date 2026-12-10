import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ArchivedAnnouncementsPage from '../pages/ArchivedAnnouncementsPage';
import * as announcementService from '../services/announcementService';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, fullName: 'Portal Administrator', email: 'admin@announcehub.local', role: 'admin' },
    isAuthenticated: true,
    isAdmin: true,
    logout: vi.fn(),
  }),
}));

vi.mock('../context/ToastContext', () => ({
  useToast: () => ({
    toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  }),
}));

vi.mock('../services/announcementService');

describe('ArchivedAnnouncementsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when no announcements are archived', async () => {
    announcementService.getArchivedAnnouncements.mockResolvedValue({
      items: [],
      meta: { total: 0, page: 1, limit: 8, totalPages: 1 },
    });

    render(
      <MemoryRouter>
        <ArchivedAnnouncementsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No archived announcements')).toBeInTheDocument();
    });
  });

  it('allows restoring an archived announcement after confirmation', async () => {
    const user = userEvent.setup();
    announcementService.getArchivedAnnouncements.mockResolvedValue({
      items: [
        {
          id: 99,
          title: 'Archived Migration Briefing',
          description: 'Historical migration briefing preserved in archive.',
          category: 'Important',
          status: 'Archived',
          effective_status: 'Archived',
          publish_date: '2026-11-01T10:00:00.000Z',
          archived_at: '2026-11-15T12:00:00.000Z',
        },
      ],
      meta: { total: 1, page: 1, limit: 8, totalPages: 1 },
    });

    announcementService.restoreAnnouncement.mockResolvedValue({
      id: 99,
      title: 'Archived Migration Briefing',
      effective_status: 'Published',
    });

    render(
      <MemoryRouter>
        <ArchivedAnnouncementsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Archived Migration Briefing')).toBeInTheDocument();
    });

    await user.click(screen.getByLabelText('Restore Archived Migration Briefing'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore Announcement' }));

    await waitFor(() => {
      expect(announcementService.restoreAnnouncement).toHaveBeenCalledWith(99);
    });
  });
});
