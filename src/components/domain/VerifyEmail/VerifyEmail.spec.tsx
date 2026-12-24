import { StrictMode } from 'react';
import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@Test/msw/server';
import { renderWithProviders } from '@Test/render';
import { VerifyEmail } from './VerifyEmail';

describe('VerifyEmail', () => {
  it('sends the token once, even under Strict Mode, and confirms', async () => {
    const verify = vi.fn(() => new HttpResponse(null, { status: 204 }));
    server.use(http.post('*/api/auth/verify-email', verify));

    renderWithProviders(
      <StrictMode>
        <VerifyEmail token="token-1" />
      </StrictMode>,
    );

    expect(await screen.findByText('Email confirmed')).toBeVisible();
    expect(verify).toHaveBeenCalledOnce();
  });

  it('explains a rejected link', async () => {
    server.use(
      http.post('*/api/auth/verify-email', () =>
        HttpResponse.json({ code: 'INVALID_OR_EXPIRED_TOKEN' }, { status: 400 }),
      ),
    );

    renderWithProviders(<VerifyEmail token="stale" />);

    expect(await screen.findByText("This link didn't work")).toBeVisible();
  });

  it('sends nothing without a token', () => {
    const verify = vi.fn(() => new HttpResponse(null, { status: 204 }));
    server.use(http.post('*/api/auth/verify-email', verify));

    renderWithProviders(<VerifyEmail />);

    expect(verify).not.toHaveBeenCalled();
  });
});
