'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@Ui/Input';
import { cn } from '@Libs/utils';
import type { PasswordInputProps } from './PasswordInput.types';

/** A password field whose value can be revealed, to check what was typed. */
export const PasswordInput = (props: PasswordInputProps) => {
  const { className, hideLabel, showLabel, ...rest } = props;
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input className={cn('pr-10', className)} type={visible ? 'text' : 'password'} {...rest} />
      <button
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
        onClick={() => setVisible((current) => !current)}
        type="button"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
};
