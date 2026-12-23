import { CheckEmailNotice } from '@Domain/CheckEmailNotice';
import { firstParam, type SearchParams } from '@Libs/search-params';

type CheckEmailProps = { searchParams: Promise<SearchParams> };

const CheckEmail = async (props: CheckEmailProps) => (
  <CheckEmailNotice email={firstParam(await props.searchParams, 'email')} />
);

export default CheckEmail;
