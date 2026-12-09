import { LoginForm } from '@Domain/LoginForm';
import { firstParam, type SearchParams } from '@Libs/search-params';
import { safeNextPath } from '@Libs/session';

type LoginProps = { searchParams: Promise<SearchParams> };

const Login = async (props: LoginProps) => (
  <LoginForm next={safeNextPath(firstParam(await props.searchParams, 'next'))} />
);

export default Login;
