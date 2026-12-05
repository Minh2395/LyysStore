"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import "../../static/css/news/news.content.css";

interface INews {
  id: string;
  title: string;
  description: string;
  image?: string | null;
  imageUrl?: string | null;
  image_url?: string | null;
  thumbnail?: string | { url?: string | null } | null;
  mediaPath?: string | null;
  media_path?: string | null;
  media?: string | { url?: string | null; thumbnail?: string | null } | null;
  url: string;
  publishedAt: string;
  source: {
    name: string;
  };
}

function getNewsImage(item: INews) {
  const mediaUrl =
    typeof item.media === "string" ? item.media : item.media?.url;
  const thumbnailUrl =
    typeof item.thumbnail === "string" ? item.thumbnail : item.thumbnail?.url;
  const image =
    item.image ||
    item.imageUrl ||
    item.image_url ||
    thumbnailUrl ||
    item.mediaPath ||
    item.media_path ||
    mediaUrl ||
    (typeof item.media === "object" ? item.media?.thumbnail : undefined);

  if (!image?.trim()) return undefined;
  if (/^(https?:)?\/\//i.test(image)) {
    return image.startsWith("//") ? `https:${image}` : image;
  }

  const backend = process.env.NEXT_PUBLIC_BACKEND_URL;
  return backend
    ? `${backend.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`
    : image;
}

export default function NewsContent() {
  const [news, setNews] = useState<INews[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failedImages, setFailedImages] = useState<Set<string>>(
    () => new Set(),
  );

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/news`,
        );

        if (!res.ok) {
          throw new Error("Không thể kết nối nguồn tin tức. Vui lòng thử lại.");
        }
        const result = await res.json();

        setNews(Array.isArray(result?.data) ? result.data : []);
      } catch (error) {
        console.error("Fetch news error:", error);
        setError(
          error instanceof Error
            ? error.message
            : "Không thể tải tin tức lúc này.",
        );
        setNews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  if (loading) {
    return <div className="news-loading">Đang tải tin tức...</div>;
  }

  return (
    <div className="news-page">
      <div className="news-header">
        <h1>TIN TỨC KÍNH MẮT & THỜI TRANG</h1>
        <p>Cập nhật xu hướng kính mắt, thời trang và người mẫu mới nhất</p>
      </div>

      {error && <p className="news-error">{error}</p>}
      {!error && news.length === 0 && (
        <p className="news-empty">Chưa có bài viết mới từ nguồn tin.</p>
      )}
      <div className="news-grid">
        {news.map((item) => {
          const imageUrl = getNewsImage(item);
          const imageKey = item.id || item.url;
          const showImage = imageUrl && !failedImages.has(imageKey);

          return (
            <a
              key={imageKey}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-card"
            >
              <div className="news-image">
                {showImage ? (
                  <Image
                    src={imageUrl}
                    fill
                    alt={item.title}
                    loading="lazy"
                    unoptimized
                    onError={() =>
                      setFailedImages((previous) => {
                        const next = new Set(previous);
                        next.add(imageKey);
                        return next;
                      })
                    }
                  />
                ) : (
                  <div className="news-image-placeholder">LYYS · EYEWEAR</div>
                )}
              </div>

              <div className="news-body">
                <span className="news-source">{item.source?.name}</span>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <div className="news-date">
                  {item.publishedAt &&
                    new Date(item.publishedAt).toLocaleDateString("vi-VN")}
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
