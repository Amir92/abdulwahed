import { localizedRedirect } from "@/lib/i18n/safe-navigation";

/**
 * Returns & refunds are not offered on this route yet. **`ACCOUNT_UI_SHOW_RETURNS`** in
 * `lib/account/account-ui-flags.ts` only controls nav links / buttons; restore a real page from git when needed.
 */
export default async function AccountReturnsPage() {
  await localizedRedirect("/account");
}
