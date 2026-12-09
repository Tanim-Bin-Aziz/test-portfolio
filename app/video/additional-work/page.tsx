import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import VideoGallerySystem from "@/components/VideoGallerySystem";
import { ADDITIONAL_WORK_FOLDERS } from "@/data/video";
import { getAdditionalWorkVideos } from "@/lib/video";

export default async function AdditionalWorkPage() {
  const videos = await getAdditionalWorkVideos();

  const items = videos.map((video) => ({
    id: video.id,
    title: video.title,
    src: video.videoUrl,
    date: video.videoDate,
    folderId: "misc",
  }));

  return (
    <>
      <Nav />
      <main className="bg-[#0c0908] min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <h1 className="font-light text-4xl md:text-6xl tracking-tight text-[#f3ece4]">
            Additional <span className="text-[#e7a08b]">Work</span>
          </h1>
          <VideoGallerySystem
            title="Additional Work"
            items={items}
            folders={ADDITIONAL_WORK_FOLDERS}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
