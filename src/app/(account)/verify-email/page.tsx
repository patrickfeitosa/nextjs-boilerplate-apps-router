import { VerifyEmail } from '@Domain/VerifyEmail';
import { firstParam, type SearchParams } from '@Libs/search-params';

type VerifyEmailPageProps = { searchParams: Promise<SearchParams> };

const VerifyEmailPage = async (props: VerifyEmailPageProps) => (
  <VerifyEmail token={firstParam(await props.searchParams, 'token')} />
);

export default VerifyEmailPage;
