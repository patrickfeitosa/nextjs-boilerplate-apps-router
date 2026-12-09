import { Label } from '@Ui/Label';
import type { FormFieldProps } from './FormField.types';

/** Label, input, hint and error for one form field. */
export const FormField = (props: FormFieldProps) => {
  const { children, error, hint, id, label } = props;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p className="text-sm text-destructive" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
};
