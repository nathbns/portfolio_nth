import Benchmark from "@/components/Benchmark";
import Moon from "@/components/Moon";
import Row from "@/components/Row";
import Section from "@/components/Section";
import { site } from "@/lib/site";

const sha = process.env.BUILD_SHA ?? "dev";
const { internship } = site;

function Links() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-1">
      {site.links.map((link) => (
        <li key={link.href}>
          <a href={link.href} target="_blank" rel="noopener noreferrer" className="link">
            {link.label}
          </a>
        </li>
      ))}
      <li>
        <a href={`mailto:${site.email}`} className="link">
          Email
        </a>
      </li>
    </ul>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[36rem] px-6">
      <div className="flex justify-center pt-[11svh]">
        <Moon />
      </div>

      <main className="after relative z-1">
        <div className="pt-14 pb-24">
          <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] leading-[1.1] font-medium tracking-[-.02em] text-bright">{site.name}</h1>
          <div className="mt-6 space-y-4">
            <p>
              I study computer science engineering at{" "}
              <a href="https://ensimag.grenoble-inp.fr/" target="_blank" rel="noopener noreferrer" className="link">
                Ensimag
              </a>
              , in Grenoble. I’m interested in what happens when a computer does many things at once: concurrency, parallel computing, and
              machine learning.
            </p>
            <p>I got into computers as a kid because of my older brother, and I still learn the same way: by building things again until they make sense.</p>
            <p>
              I’m looking for an internship from {internship.period}, in {internship.fields}.
            </p>
          </div>
          <div className="mt-8">
            <Links />
          </div>
        </div>

        <Section id="projects" title="Projects">
          <ul className="space-y-6">
            {site.projects.map((project) => (
              <Row key={project.title} title={project.title} href={project.href} end={project.made}>
                {project.description}
              </Row>
            ))}
          </ul>
        </Section>

        <Section id="studies" title="Studies">
          <ul className="space-y-6">
            {site.studies.map((degree) => (
              <Row key={degree.title} title={degree.title} end={degree.years}>
                {degree.school}
              </Row>
            ))}
          </ul>
        </Section>

        <Section id="parallel" title="On your machine">
          <p>
            One loop, split between 1, 2, 4… workers and timed on your own processor. A full line would be perfect scaling. Nothing leaves the
            page.
          </p>
          <Benchmark />
        </Section>

        <footer className="border-t border-line pt-8 pb-16">
          <p>Away from the keyboard: chess, sport, and too much tech news.</p>
          <p className="mt-4 [overflow-wrap:anywhere]">
            <a href={`mailto:${site.email}`} className="link">
              {site.email}
            </a>
          </p>
          <p className="mt-8 font-mono text-[13px] text-soft">
            <a href={`https://github.com/nathbns/portfolio_nth/commit/${sha}`} className="hover:text-bright">
              build {sha}
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
