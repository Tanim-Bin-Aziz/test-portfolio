import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProjectCard from "@/components/ProjectCard";
import { getCategories } from "@/lib/projects";

export default async function PortfolioIndexPage() {
  const categories = await getCategories();

  return (
    <>
      <Nav />
      <main className="bg-[#0c0908] min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-light text-4xl md:text-6xl tracking-tight mb-16 text-[#f3ece4]">
            The <span className="text-[#e7a08b]">Portfolio Archive</span>
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((c, i) => (
              <ProjectCard
                key={c.id}
                title={c.title}
                cover={c.cover}
                href={`/portfolio/${c.slug}`}
                priority={i < 2}
              />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
