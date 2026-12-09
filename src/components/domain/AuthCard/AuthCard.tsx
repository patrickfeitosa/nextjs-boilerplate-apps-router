import { Card, CardContent, CardFooter, CardHeader } from '@Ui/Card';
import type { AuthCardProps } from './AuthCard.types';

/** The frame every auth screen shares: a narrow card with a title. Texts arrive translated. */
export const AuthCard = (props: AuthCardProps) => {
  const { children, footer, subtitle, title } = props;

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader>
        <h1 className="text-xl font-semibold">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
      {footer ? (
        <CardFooter className="flex flex-col items-start gap-1 text-sm">{footer}</CardFooter>
      ) : null}
    </Card>
  );
};
