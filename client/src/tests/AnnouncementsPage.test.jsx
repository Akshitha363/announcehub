import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AnnouncementsPage from '../pages/AnnouncementsPage';
import * as announcementService from '../services/announcementService';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, fullName: 'Portal Administrator', email: 'admin@announcehub.local', role: 'admin' },
    isAuthenticated: true,
    isAdmin: true,
    logout: vi.fn(),
  }),
}));

const mockToastSuccess = vi.fn();
vi.mock('../context/ToastContext', () => ({
  useToast: () => ({
    toast: { success: mockToastSuccess, error: vi.fn(), info: vi.fn() },
  }),
}));

vi.mock('../services/announcementService');

describe('AnnouncementsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders announcement listing, supports search/filtering, and executes archive workflow with confirmation', async () => {
    const user = userEvent.setup();

    announcementService.getAnnouncements.mockResolvedValue({
      items: [
        {
          id: 42,
          title: 'Campus Security Protocol Update',
          description: 'Updated access guidelines for portal administrators.',
          category: 'Important',
          status: 'Published',
          effective_status: 'Published',
          is_expired: false,
          publish_date: '2026-12-01T10:00:00.000Z',
          expiry_date: null,
        },
      ],
      meta: { total: 1, page: 1, limit: 8, totalPages: 1 },
    });

    announcementService.archiveAnnouncement.mockResolvedValue({
      id: 42,
      status: 'Archived',
    });

    render(
      <MemoryRouter>
        <AnnouncementsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Campus Security Protocol Update')).toBeInTheDocument();
    });

    // Search interaction triggers API query
    const searchInput = screen.getByPlaceholderText(/Search by title/i);
    await user.type(searchInput, 'Security');
    await waitFor(() => {
      expect(announcementService.getAnnouncements).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'Security' })
      );
    });

    // Archive button opens confirmation modal
    const archiveBtn = screen.getByLabelText('Archive Campus Security Protocol Update');
    await user.click(archiveBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const confirmBtn = screen.getByRole('button', { name: 'Archive Announcement' });
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(announcementService.archiveAnnouncement).toHaveBeenCalledWith(42);
    });
    expect(mockToastSuccess).toHaveBeenCalled();
  });

  it('renders empty state when search yields zero announcements', async () => {
    const user = userEvent.setup();
    announcementService.getAnnouncements.mockResolvedValue({
      items: [],
      meta: { total: 0, page: 1, limit: 8, totalPages: 1 },
    });

    render(
      <MemoryRouter>
        <AnnouncementsPage />
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(/Search by title/i);
    await user.type(searchInput, 'NonexistentQueryXYZ');

    await waitFor(() => {
      expect(screen.getByText('No matching announcements found')).toBeInTheDocument();
    });
  });
});
