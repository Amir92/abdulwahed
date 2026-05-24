import { ProfilePageClient } from "@/components/account/profile-page-client";
import { loadAccountProfilePageData } from "@/lib/account/load-account-profile";

export default async function ProfilePage() {
  const { profile, error } = await loadAccountProfilePageData();
  return <ProfilePageClient profile={profile} loadError={error} />;
}
