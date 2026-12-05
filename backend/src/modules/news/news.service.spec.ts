import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import {
  extractOpenGraphImage,
  NewsService,
  parseNewsRss,
} from './news.service';

describe('parseNewsRss', () => {
  it('cleans XML, keeps source and media, and skips items without a link', () => {
    const articles = parseNewsRss(`
      <rss><channel>
        <item>
          <title><![CDATA[Kính &amp; thời trang <b>mới</b>]]></title>
          <link>https://example.com/a?x=1&amp;y=2</link>
          <description><![CDATA[Phong cách &amp; gọng kính]]></description>
          <media:content url="https://example.com/image.jpg" />
          <pubDate>Sat, 05 Dec 2026 10:00:00 GMT</pubDate>
          <source>Thời trang</source>
        </item>
        <item><title>Thiếu đường dẫn</title></item>
      </channel></rss>
    `);

    expect(articles).toHaveLength(1);
    expect(articles[0]).toMatchObject({
      title: 'Kính & thời trang mới',
      description: 'Phong cách & gọng kính',
      image: 'https://example.com/image.jpg',
      url: 'https://example.com/a?x=1&y=2',
      source: { name: 'Thời trang' },
    });
    expect(articles[0].publishedAt).toBe('2026-12-05T10:00:00.000Z');
  });

  it('uses the configured feed URL and returns parsed entries', async () => {
    const feedUrl = 'https://example.com/feed.xml';
    const configService = {
      get: jest.fn().mockReturnValue(feedUrl),
    } as unknown as ConfigService;
    const service = new NewsService(configService);
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(
        new Response(
          '<rss><channel><item><title>News</title><link>https://example.com</link><enclosure url="https://example.com/news.jpg" /></item></channel></rss>',
          { status: 200 },
        ),
      );

    await expect(service.getNews()).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledWith(
      new URL(feedUrl),
      expect.objectContaining({
        headers: {
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
      }),
    );
    fetchMock.mockRestore();
  });

  it('extracts images from enclosure and embedded RSS HTML', () => {
    const articles = parseNewsRss(`
      <rss><channel>
        <item>
          <title>Description image</title>
          <link>https://example.com/description</link>
          <description><![CDATA[<img alt="story" src="https://example.com/description.jpg">]]></description>
        </item>
        <item>
          <title>Encoded image</title>
          <link>https://example.com/encoded</link>
          <content:encoded><![CDATA[<div><img src='https://example.com/encoded.jpg'></div>]]></content:encoded>
        </item>
        <item>
          <title>Enclosure image</title>
          <link>https://example.com/enclosure</link>
          <enclosure url="https://example.com/enclosure.jpg" type="image/jpeg" />
        </item>
      </channel></rss>
    `);

    expect(articles.map(({ image }) => image)).toEqual([
      'https://example.com/description.jpg',
      'https://example.com/encoded.jpg',
      'https://example.com/enclosure.jpg',
    ]);
  });

  it('resolves an OpenGraph image relative to the article URL', () => {
    expect(
      extractOpenGraphImage(
        '<meta content="/images/story.jpg?size=large&amp;v=1" property="og:image">',
        'https://example.com/articles/story',
      ),
    ).toBe('https://example.com/images/story.jpg?size=large&v=1');
    expect(
      extractOpenGraphImage(
        '<meta property="og:image" content="javascript:alert(1)">',
        'https://example.com/articles/story',
      ),
    ).toBeUndefined();
  });

  it('surfaces an unavailable error when the feed cannot be reached', async () => {
    const configService = {
      get: jest.fn().mockReturnValue('https://example.com/feed.xml'),
    } as unknown as ConfigService;
    const service = new NewsService(configService);
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockRejectedValue(new Error('network error'));

    await expect(service.getNews()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    fetchMock.mockRestore();
  });
});
