// Schema.org JSON-LD builders. Only facts already published on the site go in
// here (about page, site.config); anything unconfirmed is left out.
import type { Post } from './posts';
import { categoryUrl, postUrl } from './urls';
import { site } from '../site.config';

const abs = (path: string) => new URL(path, site.url).href;
const s = site.social;

export const personId = abs('/#person');
export const websiteId = abs('/#website');

export const person = {
  '@type': 'Person',
  '@id': personId,
  name: site.author,
  url: abs('/about/'),
  image: abs('/images/me-03.jpg'),
  jobTitle: 'Software Engineer',
  worksFor: { '@type': 'Organization', name: 'Cmevo Digital' },
  sameAs: [
    `https://github.com/${s.github}`,
    `https://www.linkedin.com/in/${s.linkedin}`,
    `https://x.com/${s.twitter}`,
    `https://stackoverflow.com/users/${s.stackoverflow}`,
    `https://${s.medium}.medium.com/`,
  ],
};

export const website = {
  '@type': 'WebSite',
  '@id': websiteId,
  name: site.title,
  url: abs('/'),
  description: site.description,
  inLanguage: 'en',
  publisher: { '@id': personId },
};

export const homeGraph = { '@context': 'https://schema.org', '@graph': [website, person] };

export const aboutGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    person,
    {
      '@type': 'ProfilePage',
      url: abs('/about/'),
      name: `About ${site.author}`,
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId },
    },
  ],
};

export function postGraph(post: Post) {
  const d = post.data;
  const url = abs(postUrl(post));
  const crumbs = [
    { name: 'Home', item: abs('/') },
    ...d.categories.slice(0, 1).map((c) => ({ name: c, item: abs(categoryUrl(c)) })),
    { name: d.title, item: url },
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: d.title,
        ...(d.summary && { description: d.summary }),
        url,
        mainEntityOfPage: url,
        image: abs(d.cover || site.defaultImage),
        datePublished: d.date.toISOString(),
        dateModified: (d.update_date ?? d.date).toISOString(),
        author: { '@id': personId, '@type': 'Person', name: site.author, url: abs('/about/') },
        publisher: { '@id': personId },
        isPartOf: { '@id': websiteId },
        inLanguage: 'en',
        ...(d.tags.length && { keywords: d.tags.join(', ') }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
      },
    ],
  };
}
