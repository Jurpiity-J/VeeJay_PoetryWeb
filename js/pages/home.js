import { el, link } from "../ui.js";
import { compareNewest, getAllPoems, poemEntry, poemHref } from "../poems.repo.js";

export default function Home() {
  const poems = getAllPoems().sort(compareNewest);
  const [featured, ...others] = poems;
  const archive = featured
    ? el("div", { class: "entry-list" }, [featured, ...others.slice(0, 2)].map(poem => poemEntry(poem, {}, "h3")))
    : el("p", { class: "section-copy", text: "Published poems will appear here as they’re released." });

  return el("div", { class: "home" }, [
    el("section", { class: "hero", "aria-labelledby": "home-title" }, [
      el("div", { class: "hero-copy" }, [
        el("p", { class: "eyebrow hero-eyebrow", text: "An independent poetry journal" }),
        el("h1", { id: "home-title", class: "hero-title" }, [
          document.createTextNode("Between "),
          el("em", { text: "the words." })
        ]),
        el("p", { class: "hero-deck", text: "A home for poetry, reflection and the things left unsaid." }),
        featured
          ? link(`Read ${featured.title}`, poemHref(featured.id), "btn primary")
          : link("Explore the archive", "#/library", "btn primary")
      ]),
      el("img", {
        class: "cover-image",
        src: "./assets/calla-cover.webp",
        srcset: "./assets/calla-cover-small.webp 720w, ./assets/calla-cover.webp 1440w",
        sizes: "(max-width: 760px) 90vw, (max-width: 1360px) 52vw, 690px",
        width: 1440,
        height: 1080,
        alt: "A white calla lily unfolding against a dark background",
        fetchpriority: "high"
      })
    ]),
    el("div", { class: "home-desk" }, [
      el("section", { class: "home-archive", "aria-labelledby": "home-archive-title" }, [
        el("div", { class: "section-heading" }, [
          el("h2", { id: "home-archive-title", text: "From the archive" }),
          link("Browse all", "#/library")
        ]),
        archive
      ]),
      el("section", { class: "home-studio", "aria-labelledby": "home-studio-title" }, [
        el("h2", { id: "home-studio-title", text: "Writing studio" }),
        el("p", { class: "section-copy", text: "A private place to draft, revise and keep your poems on this device." }),
        link("Open studio", "#/editor")
      ])
    ])
  ]);
}
