import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SimpleCard from "@/components/SimpleCard";
import { getAboutItems } from "@/lib/about";

export default async function AboutIndexPage() {
  const aboutItems = await getAboutItems();

  return (
    <>
      <Nav />
      <main className="bg-[#0c0908] min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-light text-4xl md:text-6xl tracking-tight mb-16 text-[#f3ece4]">
            About <span className="text-[#e7a08b]">Me</span>
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {aboutItems.map((item, i) => (
              <SimpleCard
                key={item.id}
                title={item.title}
                cover={item.cover}
                href={`/about/${item.slug}`}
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
