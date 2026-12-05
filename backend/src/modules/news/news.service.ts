import type { LookupAddress } from 'node:dns';
import { lookup as dnsLookup } from 'node:dns/promises';
import { request as httpsRequest } from 'node:https';
import { isIP } from 'node:net';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  image: string;
  url: string;
  publishedAt: string;
  source: { name: string };
}

const DEFAULT_NEWS_RSS_URL =
  'https://news.google.com/rss/search?q=m%E1%BA%AFt+k%C3%ADnh+OR+k%C3%ADnh+m%C3%A1t+OR+k%C3%ADnh+th%E1%BB%9Di+trang+OR+ph%E1%BB%91i+%C4%91%E1%BB%93+v%E1%BB%9Bi+k%C3%ADnh&hl=vi&gl=VN&ceid=VN:vi';

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(parseInt(code, 16)),
    )
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function readTag(xml: string, tag: string) {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = xml.match(
    new RegExp(
      `<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}\\s*>`,
      'i',
    ),
  );
  return match?.[1] ? decodeXml(match[1]).trim() : '';
}

function readAttribute(xml: string, tag: string, attribute: string) {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedAttribute = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const element = xml.match(new RegExp(`<${escapedTag}\\b([^>]*)\\/?>`, 'i'));
  const value = element?.[1]?.match(
    new RegExp(`\\b${escapedAttribute}\\s*=\\s*["']([^"']+)["']`, 'i'),
  )?.[1];
  return value ? decodeXml(value) : '';
}

function readHtmlAttribute(tag: string, attribute: string) {
  const escapedAttribute = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const value = tag.match(
    new RegExp(
      `\\b${escapedAttribute}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      'i',
    ),
  );
  return value ? decodeXml(value[1] ?? value[2] ?? value[3] ?? '') : '';
}

function extractHtmlImage(html: string) {
  const tags = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const source = readHtmlAttribute(tag, 'src');
    if (source) return source;
  }
  return '';
}

export function extractOpenGraphImage(html: string, pageUrl: string) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const property = (
      readHtmlAttribute(tag, 'property') || readHtmlAttribute(tag, 'name')
    ).toLowerCase();
    if (property !== 'og:image' && property !== 'og:image:url') continue;

    const content = readHtmlAttribute(tag, 'content');
    if (!content) continue;
    try {
      const imageUrl = new URL(content, pageUrl);
      if (imageUrl.protocol === 'https:' || imageUrl.protocol === 'http:') {
        return imageUrl.href;
      }
    } catch {
      continue;
    }
  }
  return undefined;
}

function cleanText(value: string) {
  return decodeXml(value.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseNewsRss(xml: string): NewsArticle[] {
  const items: string[] =
    xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi) ?? [];

  return items.flatMap((item) => {
    const title = cleanText(readTag(item, 'title'));
    const url = readTag(item, 'link') || readTag(item, 'guid');
    if (!title || !url) return [];

    const description = readTag(item, 'description');
    const encodedContent = readTag(item, 'content:encoded');
    const image =
      readAttribute(item, 'media:content', 'url') ||
      readAttribute(item, 'media:thumbnail', 'url') ||
      readAttribute(item, 'enclosure', 'url') ||
      extractHtmlImage(description) ||
      extractHtmlImage(encodedContent);
    const source = cleanText(readTag(item, 'source')) || 'Google News';
    const publishedAt = readTag(item, 'pubDate');
    const guid = readTag(item, 'guid') || url;

    return [
      {
        id: guid,
        title,
        description: cleanText(description),
        image,
        url,
        publishedAt:
          publishedAt && !Number.isNaN(Date.parse(publishedAt))
            ? new Date(publishedAt).toISOString()
            : '',
        source: { name: source },
      },
    ];
  });
}

function isPublicAddress(address: string) {
  const family = isIP(address);
  if (family === 4) {
    const [first, second, third] = address.split('.').map(Number);
    if (
      first === 0 ||
      first === 10 ||
      first === 127 ||
      first >= 224 ||
      (first === 100 && second >= 64 && second <= 127) ||
      (first === 169 && second === 254) ||
      (first === 172 && second >= 16 && second <= 31) ||
      (first === 192 &&
        (second === 0 ||
          second === 2 ||
          (second === 88 && third === 99) ||
          second === 168)) ||
      (first === 198 &&
        (second === 18 || second === 19 || (second === 51 && third === 100))) ||
      (first === 203 && second === 0 && third === 113)
    ) {
      return false;
    }
    return true;
  }

  if (family !== 6) return false;
  const normalized = address.toLowerCase();
  const firstBlock = parseInt(normalized.split(':')[0] || '0', 16);
  return (
    firstBlock >= 0x2000 &&
    firstBlock <= 0x3fff &&
    !/^2001:(?:0|2|10|20|db8):/i.test(normalized) &&
    !normalized.startsWith('2002:') &&
    !normalized.startsWith('3fff:')
  );
}

async function resolvePublicAddress(url: URL) {
  if (url.protocol !== 'https:' || url.username || url.password)
    return undefined;

  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  const family = isIP(hostname);
  let addresses: LookupAddress[];
  if (family === 4 || family === 6) {
    addresses = [{ address: hostname, family }];
  } else {
    addresses = await dnsLookup(hostname, { all: true, verbatim: true });
  }
  if (
    !addresses.length ||
    addresses.some(({ address }) => !isPublicAddress(address))
  ) {
    return undefined;
  }
  return addresses[0];
}

async function fetchArticleHtml(
  url: URL,
  redirects = 0,
  deadline = Date.now() + 4000,
): Promise<{ html: string; url: URL } | undefined> {
  if (Date.now() >= deadline) return undefined;
  const address = await resolvePublicAddress(url);
  if (!address) return undefined;

  return new Promise((resolve, reject) => {
    const request = httpsRequest(
      url,
      {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml',
          'Accept-Encoding': 'identity',
          'User-Agent': 'LyysStoreNewsImageFetcher/1.0',
        },
        lookup: (_hostname, _options, callback) =>
          callback(null, address.address, address.family),
      },
      (response) => {
        const status = response.statusCode ?? 0;
        if (status >= 300 && status < 400) {
          const location = response.headers.location;
          request.removeListener('error', reject);
          response.destroy();
          if (!location || redirects >= 3) {
            resolve(undefined);
            return;
          }
          let redirectUrl: URL;
          try {
            redirectUrl = new URL(location, url);
          } catch {
            resolve(undefined);
            return;
          }
          void fetchArticleHtml(redirectUrl, redirects + 1, deadline).then(
            resolve,
            reject,
          );
          return;
        }

        const contentType = response.headers['content-type'] ?? '';
        const contentLength = Number(response.headers['content-length'] ?? 0);
        if (
          status !== 200 ||
          !/^(text\/html|application\/xhtml\+xml)\b/i.test(contentType)
        ) {
          request.removeListener('error', reject);
          response.destroy();
          resolve(undefined);
          return;
        }
        if (contentLength > 1024 * 1024) {
          request.destroy(new Error('Article HTML exceeded the size limit'));
          return;
        }

        const chunks: Buffer[] = [];
        let size = 0;
        response.on('data', (chunk: Buffer | string) => {
          const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          size += buffer.length;
          if (size > 1024 * 1024) {
            request.destroy(new Error('Article HTML exceeded the size limit'));
            return;
          }
          chunks.push(buffer);
        });
        response.on('end', () =>
          resolve({ html: Buffer.concat(chunks).toString('utf8'), url }),
        );
      },
    );

    request.setTimeout(Math.max(1, deadline - Date.now()), () =>
      request.destroy(new Error('Article HTML request timed out')),
    );
    request.once('error', reject);
    request.end();
  });
}

@Injectable()
export class NewsService {
  private readonly logger = new Logger(NewsService.name);

  constructor(private readonly configService: ConfigService) {}

  async getNews(): Promise<NewsArticle[]> {
    const configuredUrl =
      this.configService.get<string>('NEWS_RSS_URL') || DEFAULT_NEWS_RSS_URL;

    let feedUrl: URL;
    try {
      feedUrl = new URL(configuredUrl);
      if (feedUrl.protocol !== 'https:') throw new Error('HTTPS required');
    } catch {
      throw new ServiceUnavailableException(
        'The configured news RSS URL is invalid.',
      );
    }

    let response: Response;
    try {
      response = await fetch(feedUrl, {
        headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new ServiceUnavailableException(
        'The eyewear news feed could not be reached. Please try again later.',
      );
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `The eyewear news feed returned HTTP ${response.status}.`,
      );
    }

    let xml: string;
    try {
      xml = await response.text();
    } catch {
      throw new ServiceUnavailableException(
        'The eyewear news feed response could not be read.',
      );
    }
    if (!xml.trim() || !/<(?:rss|feed)\b/i.test(xml)) {
      throw new ServiceUnavailableException(
        'The eyewear news feed returned an invalid RSS document.',
      );
    }

    const articles = parseNewsRss(xml)
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
      .slice(0, 30);

    let nextArticle = 0;
    const workerCount = Math.min(6, articles.length);
    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (nextArticle < articles.length) {
          const article = articles[nextArticle++];
          if (article.image) continue;

          try {
            const page = await fetchArticleHtml(new URL(article.url));
            if (page) {
              article.image =
                extractOpenGraphImage(page.html, page.url.href) ?? '';
            }
          } catch (error) {
            this.logger.debug(
              `Could not extract an OpenGraph image: ${
                error instanceof Error ? error.message : 'request failed'
              }`,
            );
          }
        }
      }),
    );
    return articles;
  }
}
