import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SimpleCard from "@/components/SimpleCard";
import { getPageVideos, toVideoItem } from "@/lib/video";
import { getVideoProjects } from "@/lib/video-projects";

export default async function VideoIndexPage() {
  const [videos, projects] = await Promise.all([
    getPageVideos(),
    getVideoProjects(),
  ]);

  const extraLinks = [
    {
      title: "CLO 3D",
      cover: "/media/hero-poster.jpg",
      href: "/video/clo-3d",
    },
    {
      title: "Additional Work",
      cover: "/media/hero-poster.jpg",
      href: "/video/additional-work",
    },
    ...projects.map((project) => ({
      title: project.title,
      cover: project.cover || "/media/hero-poster.jpg",
      href: `/video/${project.slug}`,
    })),
  ];

  return (
    <>
      <Nav />
      <main className="bg-[#0c0908] min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-light text-4xl md:text-6xl tracking-tight mb-16 text-[#f3ece4]">
            Video <span className="text-[#e7a08b]">Gallery</span>
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {videos.map((video, i) => {
              const item = toVideoItem(video);
              return (
                <SimpleCard
                  key={item.id}
                  title={item.title}
                  cover={item.cover}
                  href={`/video/${item.slug}`}
                  priority={i < 2}
                />
              );
            })}
            {extraLinks.map((item, i) => (
              <SimpleCard
                key={item.href}
                title={item.title}
                cover={item.cover}
                href={item.href}
                priority={videos.length + i < 2}
              />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
