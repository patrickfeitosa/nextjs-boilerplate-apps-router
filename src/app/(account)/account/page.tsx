import { AccountPanel } from '@Domain/AccountPanel';

// proxy.ts sends visitors without a session to the login page first.
const Account = () => <AccountPanel />;

export default Account;
