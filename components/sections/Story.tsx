import { siteConfig } from "@/config/site";
import { getDict, getLocale } from "@/lib/i18n-server";
import { StoryVideo } from "../StoryVideo";

export async function Story() {
  const t = getDict(await getLocale());
  const { paragraphs } = siteConfig.story;
  const { video } = siteConfig;
  return (
    <section id="story" className="section">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow">DuduLuxe</p>
          <h2 className="h2 mt-3">{t.story.title}</h2>
          <div className="mt-6 space-y-4 text-lg text-mute">
            {paragraphs.length > 0 ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>{t.story.pending}</p>}
          </div>
        </div>
        <figure>
          <StoryVideo src={video.src} poster={video.poster} captions={[...video.captions]} />
          <figcaption className="mt-3 text-sm text-mute">{t.story.videoTitle}</figcaption>
        </figure>
      </div>
    </section>
  );
}
