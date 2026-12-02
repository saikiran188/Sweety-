import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ReadingFormModal from '../components/readings/ReadingFormModal';
import LoginPage from '../pages/LoginPage';
import { ToastProvider } from '../context/ToastContext';
import { getTodayDateString } from '../utils/formatters';

const mockLogin = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    login: mockLogin,
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

describe('ReadingFormModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('shows validation errors for missing, out-of-range, and decimal glucose values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ReadingFormModal open={true} onClose={vi.fn()} onSubmit={onSubmit} />
    );

    const saveBtn = screen.getByRole('button', { name: /save reading/i });
    await user.click(saveBtn);
    expect(screen.getByText('Please enter a glucose value.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    const input = screen.getByLabelText(/glucose value/i);
    await user.type(input, '35');
    await user.click(saveBtn);
    expect(screen.getByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, '125.5');
    await user.click(saveBtn);
    expect(screen.getByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits valid reading and closes modal', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});
    const onClose = vi.fn();

    render(
      <ReadingFormModal open={true} onClose={onClose} onSubmit={onSubmit} />
    );

    const input = screen.getByLabelText(/glucose value/i);
    await user.type(input, '145');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        reading_date: getTodayDateString(),
        time_slot: 'MORNING_FASTING',
        glucose_value: 145,
      });
      expect(onClose).toHaveBeenCalled();
    });
  });

  test('displays backend validation error message when submission fails', async () => {
    const user = userEvent.setup();
    const backendError = {
      response: {
        data: {
          message: 'You already have a Morning fasting reading for this date.',
        },
      },
    };
    const onSubmit = vi.fn().mockRejectedValue(backendError);

    render(
      <ReadingFormModal open={true} onClose={vi.fn()} onSubmit={onSubmit} />
    );

    await user.type(screen.getByLabelText(/glucose value/i), '110');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(
      await screen.findByText('You already have a Morning fasting reading for this date.')
    ).toBeInTheDocument();
  });
});

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('shows validation messages for empty email and password', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });
});
