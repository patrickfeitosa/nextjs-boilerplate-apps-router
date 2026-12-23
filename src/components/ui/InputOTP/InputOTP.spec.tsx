import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { describe, expect, it, vi } from 'vitest';
import { InputOTP, InputOTPGroup, InputOTPSlot } from './InputOTP';

const Harness = (props: { onComplete?: (value: string) => void }) => {
  const [value, setValue] = useState('');

  return (
    <InputOTP
      aria-label="Login code"
      maxLength={6}
      onChange={setValue}
      onComplete={props.onComplete}
      pattern={REGEXP_ONLY_DIGITS}
      value={value}
    >
      <InputOTPGroup>
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <InputOTPSlot index={index} key={index} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
};

describe('InputOTP', () => {
  it('is one field to assistive tech, and reports the complete code', async () => {
    const onComplete = vi.fn();
    render(<Harness onComplete={onComplete} />);

    const input = screen.getByRole('textbox', { name: 'Login code' });
    await userEvent.type(input, '042137');

    expect(input).toHaveValue('042137');
    expect(onComplete).toHaveBeenCalledWith('042137');
  });

  it('accepts digits only and stops at the length', async () => {
    render(<Harness />);

    const input = screen.getByRole('textbox', { name: 'Login code' });
    await userEvent.type(input, '12ab3456789');

    expect(input).toHaveValue('123456');
  });

  it('takes a pasted code', async () => {
    const onComplete = vi.fn();
    render(<Harness onComplete={onComplete} />);

    await userEvent.click(screen.getByRole('textbox', { name: 'Login code' }));
    await userEvent.paste('654321');

    expect(onComplete).toHaveBeenCalledWith('654321');
  });
});
