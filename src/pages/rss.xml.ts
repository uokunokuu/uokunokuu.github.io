import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../site';

export async function GET(context: APIContext) {
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site!,
    items: posts.map(({ id, data }) => ({
      title: data.title,
      pubDate: data.date,
      description: data.task,
      link: `/posts/${id}/`,
    })),
  });
}
