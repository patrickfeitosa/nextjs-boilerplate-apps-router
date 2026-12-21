import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@Test/render';
import { Main } from './Main';

describe('<Main />', () => {
  it('renders the default translated heading', () => {
    renderWithProviders(<Main />);

    expect(screen.getByRole('heading', { level: 1, name: /next\.js boilerplate/i })).toBeVisible();
  });

  it('renders the provided title and description', () => {
    renderWithProviders(<Main description="custom description" title="custom title" />);

    expect(screen.getByRole('heading', { name: 'custom title' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'custom description' })).toBeVisible();
  });
});
