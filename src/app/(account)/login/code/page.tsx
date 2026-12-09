import { redirect } from 'next/navigation';
import { LoginCodeForm } from '@Domain/LoginCodeForm';
import { firstParam, type SearchParams } from '@Libs/search-params';
import { safeNextPath } from '@Libs/session';

type LoginCodeProps = { searchParams: Promise<SearchParams> };

const LoginCode = async (props: LoginCodeProps) => {
  const params = await props.searchParams;
  const challengeId = firstParam(params, 'challenge');
  const next = safeNextPath(firstParam(params, 'next'));

  // Reached without step one (a bookmark, a reload much later): start again.
  if (!challengeId) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return (
    <LoginCodeForm
      challengeId={challengeId}
      next={next}
      sentTo={firstParam(params, 'sentTo') ?? ''}
    />
  );
};

export default LoginCode;
