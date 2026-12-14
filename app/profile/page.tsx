import Nav from "@/components/Nav";
import CvViewer from "@/components/profile/CvViewer";
import { getActiveCv } from "@/lib/cv";
import { getProfile } from "@/lib/profile";

const viewerTheme = {
  border: "rgba(255,255,255,0.10)",
  foreground: "#f5f5f7",
  mutedForeground: "#9a9aa2",
  secondary: "#1a1a1f",
};

export default async function ProfilePage() {
  const [profile, cv] = await Promise.all([getProfile(), getActiveCv()]);

  // The CV uploaded under /dashboard/about wins; the profile editor's own
  // upload is only used when there is none.
  const url = cv?.fileUrl ?? profile.cvUrl;

  return (
    <>
      <Nav />
      <main className="min-h-screen bg-[#0c0908] px-4 pb-10 pt-28 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="sr-only">{profile.name} – CV</h1>
          {url ? (
            <CvViewer
              key={url}
              url={url}
              fileName={`${profile.name.trim().replace(/\s+/g, "-")}-CV.pdf`}
              theme={viewerTheme}
            />
          ) : (
            <p className="py-24 text-center text-sm text-[#9a9aa2]">
              No CV uploaded yet.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
