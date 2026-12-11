import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('VERITAX AI Web Foundation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders header, health status, and sign-in form', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'veritax-api-gateway',
          version: '0.1.0',
          timestamp: new Date().toISOString(),
          dependencies: {
            mongodb: { status: 'up' },
            ai_service: { status: 'up' },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    render(<App />);
    expect(screen.getByText('VERITAX AI')).toBeInTheDocument();
    expect(screen.getByText('Sign In to VERITAX AI')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Gateway: OK')).toBeInTheDocument();
    });
  });

  it('toggles to registration mode and renders role selector', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network offline'));

    render(<App />);
    fireEvent.click(screen.getByText('Need an account? Register'));

    expect(screen.getByText('Create VERITAX AI Account')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Role')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Backend Gateway Unreachable')).toBeInTheDocument();
    });
  });
});
