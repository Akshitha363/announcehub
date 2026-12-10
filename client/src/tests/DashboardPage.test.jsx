import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DashboardPage from '../pages/DashboardPage';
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

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders statistics and recent announcements from database stats', async () => {
    announcementService.getDashboardStats.mockResolvedValue({
      total: 10,
      active: 9,
      published: 6,
      livePublished: 5,
      scheduled: 2,
      draft: 1,
      archived: 1,
      expired: 1,
      byCategory: {
        General: 2,
        Events: 2,
        Academic: 2,
        Technical: 2,
        Important: 2,
      },
      recent: [
        {
          id: 1,
          title: 'Q4 Infrastructure Maintenance Notice',
          category: 'Technical',
          status: 'Published',
          effective_status: 'Published',
          is_expired: false,
          publish_date: new Date().toISOString(),
        },
      ],
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Total Announcements')).toBeInTheDocument();
    });

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('Q4 Infrastructure Maintenance Notice')).toBeInTheDocument();
  });

  it('renders empty dashboard state when total announcements is zero', async () => {
    announcementService.getDashboardStats.mockResolvedValue({
      total: 0,
      active: 0,
      published: 0,
      livePublished: 0,
      scheduled: 0,
      draft: 0,
      archived: 0,
      expired: 0,
      byCategory: {},
      recent: [],
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Your dashboard is empty')).toBeInTheDocument();
    });
    expect(screen.getByText('Create First Announcement')).toBeInTheDocument();
  });
});
