import type { Metadata } from 'next';
import { PasswordForm } from '../forms';
import { PanelHead } from '../ui';

export const metadata: Metadata = { title: 'Change password' };

export default function Password() {
  return <><PanelHead title="Change password" crumb="Password" /><PasswordForm /></>;
}
