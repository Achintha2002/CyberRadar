"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Newspaper } from "lucide-react";

type Story = { title: string; url: string; published: string };
const source = "https://www.bleepingcomputer.com/news/security/";

function parseStories(xml: string): Story[] {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (!doc.querySelector("rss channel") || doc.querySelector("parsererror")) throw new Error("Invalid feed");
  const stories: Story[] = [];
  for (const item of doc.querySelectorAll("item")) {
    const field = (name: string) => item.querySelector(name)?.textContent?.trim() ?? "";
    const title = field("title");
    const url = field("link");
    const time = Date.parse(field("pubDate"));
    if (!title || !url.startsWith(source) || !Number.isFinite(time)) continue;
    stories.push({ title, url, published: new Date(time).toISOString() });
  }
  return stories.sort((a, b) => b.published.localeCompare(a.published)).slice(0, 5);
}

export function IncidentNews() {
  const [stories, setStories] = useState<Story[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function update() {
      try {
        const response = await fetch("/api/headlines", { signal: controller.signal });
        if (!response.ok) throw new Error("Feed unavailable");
        const latest = parseStories(await response.text());
        if (!controller.signal.aborted) {
          setStories(latest);
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void update();
    const timer = setInterval(update, 600_000);
    return () => { controller.abort(); clearInterval(timer); };
  }, []);

  return (
    <section id="news" className="monitor-panel">
      <h2><Newspaper size={18} />Cyber news</h2>
      <div className="brief-body">
        <a className="brief-caption inline-flex items-center gap-1" href={source} target="_blank" rel="noreferrer">BleepingComputer · Security desk <ArrowUpRight size={13} /></a>
        {failed && <p role="status">News refresh unavailable.{stories?.length ? " Showing previously loaded headlines." : " Visit the security desk for updates."}</p>}
        {!failed && !stories && <p role="status">Loading headlines…</p>}
        {stories?.length === 0 && <p>No security headlines in the current feed.</p>}
        <ul>{stories?.map((story) => <li key={story.url} className="news-story">
          <time dateTime={story.published}>{new Date(story.published).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC</time>
          <a href={story.url} target="_blank" rel="noreferrer">{story.title} <ArrowUpRight size={14} /></a>
        </li>)}</ul>
      </div>
    </section>
  );
}
