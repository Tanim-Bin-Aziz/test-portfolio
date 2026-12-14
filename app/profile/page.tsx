import ProfileView from "@/components/profile/ProfileView";
import { getActiveCv } from "@/lib/cv";
import { getProfile } from "@/lib/profile";

export default async function ProfilePage() {
  const [profile, cv] = await Promise.all([getProfile(), getActiveCv()]);

  // The CV uploaded under /dashboard/about wins; the profile editor's own
  // upload is only used when there is none.
  return (
    <ProfileView profile={{ ...profile, cvUrl: cv?.fileUrl ?? profile.cvUrl }} />
  );
}
