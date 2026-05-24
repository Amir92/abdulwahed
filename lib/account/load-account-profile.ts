import "server-only";

import { getCustomerMe } from "@/lib/api/customer";
import { mapAccountProfileDetail, type AccountProfileDetail } from "@/lib/customer/account-mappers";
import { readStorefrontSession } from "@/lib/session/read-storefront-session";

export async function loadAccountProfilePageData(): Promise<{
  profile: AccountProfileDetail | null;
  error: string | null;
}> {
  const session = await readStorefrontSession();
  if (!session.handshake || !session.mage) {
    return { profile: null, error: null };
  }

  const res = await getCustomerMe(session.handshake, session.mage);
  if (!res.ok) {
    return { profile: null, error: "We couldn't load your profile. Please try again." };
  }

  const profile = mapAccountProfileDetail(res.body);
  if (!profile) {
    return { profile: null, error: "Invalid profile data from the server." };
  }

  return { profile, error: null };
}
