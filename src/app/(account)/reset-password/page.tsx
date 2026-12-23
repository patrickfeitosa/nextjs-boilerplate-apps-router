import { ResetPasswordForm } from '@Domain/ResetPasswordForm';
import { firstParam, type SearchParams } from '@Libs/search-params';

type ResetPasswordProps = { searchParams: Promise<SearchParams> };

const ResetPassword = async (props: ResetPasswordProps) => (
  <ResetPasswordForm token={firstParam(await props.searchParams, 'token')} />
);

export default ResetPassword;
