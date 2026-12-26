// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../src/pages/Login';
import Register from '../src/pages/Register';
import { PasswordInput } from '../src/components/ui/PasswordInput';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  refreshProfile: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  toastInfo: vi.fn(),
}));

vi.mock('../src/services/auth', () => ({ signIn: mocks.signIn, signUp: mocks.signUp }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ refreshProfile: mocks.refreshProfile }) }));
vi.mock('../src/context/ToastContext', () => ({
  useToast: () => ({ success: mocks.toastSuccess, error: mocks.toastError, info: mocks.toastInfo }),
}));
vi.mock('../src/lib/env', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/lib/env')>()),
  isPreviewMode: false,
}));

describe('Password visibility toggle', () => {
  beforeEach(() => {
    mocks.signIn.mockResolvedValue({ full_name: 'Priya Sharma', role: 'customer' });
    mocks.signUp.mockResolvedValue({ needsEmailConfirmation: false });
    mocks.refreshProfile.mockResolvedValue(undefined);
    mocks.signIn.mockClear();
    mocks.signUp.mockClear();
  });

  afterEach(() => cleanup());

  it('hides by default, reveals on click, hides again, preserves value and never submits the form', () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <PasswordInput value="secret123" onChange={() => {}} aria-label="Test password" />
      </form>
    );

    const input = screen.getByLabelText('Test password') as HTMLInputElement;
    expect(input.type).toBe('password');
    expect(input.value).toBe('secret123');

    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle.getAttribute('type')).toBe('button');

    fireEvent.click(toggle);
    expect(input.type).toBe('text');
    expect(input.value).toBe('secret123');
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input.type).toBe('password');
    expect(input.value).toBe('secret123');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('works on the Login page without changing the submitted password', async () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const password = screen.getByPlaceholderText('Your password') as HTMLInputElement;
    fireEvent.change(password, { target: { value: 'my-secret-pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password.type).toBe('text');
    expect(password.value).toBe('my-secret-pass');

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'priya@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    await waitFor(() => expect(mocks.signIn).toHaveBeenCalledWith('priya@example.com', 'my-secret-pass'));
  });

  it('works on the Register page without changing the submitted password', async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const password = screen.getByPlaceholderText('Create a password') as HTMLInputElement;
    fireEvent.change(password, { target: { value: 'new-pass-123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password.type).toBe('text');
    expect(password.value).toBe('new-pass-123');

    fireEvent.change(screen.getByPlaceholderText('Priya Sharma'), { target: { value: 'Priya Sharma' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'priya@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('9876543210'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: /Create My Account/i }));
    await waitFor(() => expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({ password: 'new-pass-123' })));
  });
});
