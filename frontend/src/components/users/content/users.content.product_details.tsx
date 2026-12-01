"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCartOutlined,
  MinusOutlined,
  PlusOutlined,
  ZoomInOutlined,
  StarFilled,
  HeartFilled,
  HeartOutlined,
} from "@ant-design/icons";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { message } from "antd";
import { useCart } from "./users.content.cart";
import { WishlistToggleButton } from "./users.content.wishlist";

import "@/static/css/users/users.content.product_details.css";

interface ProductDetailsProps {
  product: ProductDetailItem | null;
}

type CategoryReference =
  | string
  | {
      _id?: string;
      id?: string;
      name?: string;
      slug?: string;
      parent_id?: string | { _id?: string } | null;
    }
  | null;

type ProductCardItem = {
  _id?: string;
  id?: string;
  slug?: string;
  name?: string;
  description?: string;
  image?: string | null;
  base_price?: number | string;
  status?: string;
  category_id?: CategoryReference;
  category?: CategoryReference;
  tags?: string[];
};

type ProductDetailItem = ProductCardItem & {
  images?: string[];
  stock?: number | string;
  branches?: string[];
};

type CategoryItem = {
  _id?: string;
  id?: string;
  name?: string;
  slug?: string;
  parent_id?: string | { _id?: string } | null;
};

interface ProductReview {
  _id: string;
  author: { name: string };
  rating: number;
  comment: string;
  createdAt: string;
  likesCount: number;
  likedByMe: boolean;
}

const getProductId = (item?: ProductCardItem) =>
  item?._id || item?.id || item?.slug || "";

const getProductIdentity = (item?: ProductCardItem) => {
  const id = getProductId(item);
  return id || item?.name || "";
};

const getCategory = (item?: ProductCardItem) => {
  const category = item?.category_id ?? item?.category;
  return typeof category === "object" ? category : null;
};

const getCategoryId = (item?: ProductCardItem) => {
  const category = item?.category_id ?? item?.category;
  if (typeof category === "string") return category;
  return category?._id || category?.id || "";
};

const getCategorySlug = (item?: ProductCardItem) =>
  getCategory(item)?.slug || "";

const getProductHref = (item?: ProductCardItem) => {
  const id = getProductId(item);
  return id ? `/products/${id}` : "#";
};

const getProductImageSrc = (item?: ProductCardItem) =>
  item?.image && /^https?:\/\//i.test(item.image)
    ? item.image
    : item?.image
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${item.image}`
    : "/images/no-image.jpg";

function ProductCard({ item, href }: { item: ProductCardItem; href: string }) {
  const imageSrc = getProductImageSrc(item);
  const price = Number(item?.base_price ?? 0) || 0;
  const statusLabel =
    item.status === "ACTIVE"
      ? "Đang kinh doanh"
      : item.status === "DRAFT"
        ? "Sắp ra mắt"
        : "Tạm ngừng";

  return (
    <article className="related-card">
      <Link href={href} className="related-card__link">
        <Image
          src={imageSrc}
          alt={item?.name || "Sản phẩm"}
          width={180}
          height={180}
          unoptimized
          sizes="(max-width: 768px) 100vw, 180px"
        />
      </Link>
      <div className="related-info">
        <div className="related-info__name">
          <Link href={href}>{item?.name || "Sản phẩm"}</Link>
          {getProductId(item) && (
            <WishlistToggleButton
              product={{
                _id: getProductId(item),
                name: item.name || "Sản phẩm",
                base_price: price,
                slug: item.slug,
                image: item.image,
                status: item.status,
              }}
            />
          )}
        </div>
        <span>{price.toLocaleString("vi-VN")} ₫</span>
        <small
          className={`related-status status-${item.status?.toLowerCase() || "unknown"}`}
        >
          {statusLabel}
        </small>
      </div>
    </article>
  );
}

function RecommendationSection({
  title,
  products,
  loading,
  error,
  emptyMessage,
}: {
  title: string;
  products: ProductCardItem[];
  loading: boolean;
  error: boolean;
  emptyMessage: string;
}) {
  return (
    <section className="recommendation-section" aria-label={title}>
      <h2>{title}</h2>
      {loading ? (
        <div className="related-list" aria-label={`Đang tải ${title}`}>
          {Array.from({ length: 4 }, (_, index) => (
            <div className="related-skeleton" key={index} aria-hidden="true">
              <div className="related-skeleton-image" />
              <div className="related-skeleton-line" />
              <div className="related-skeleton-line short" />
            </div>
          ))}
        </div>
      ) : products.length ? (
        <div className="related-list">
          {products.map((item, index) => (
            <ProductCard
              key={getProductId(item) || `${title}-${index}`}
              item={item}
              href={getProductHref(item)}
            />
          ))}
        </div>
      ) : (
        <p className="recommendation-empty" role="status">
          {error ? "Không thể tải gợi ý sản phẩm lúc này." : emptyMessage}
        </p>
      )}
    </section>
  );
}

const getParentCategoryId = (category?: CategoryItem | null) => {
  const parent = category?.parent_id;
  return typeof parent === "string" ? parent : parent?._id || "";
};

const isLensProduct = (
  item: ProductCardItem,
  categoriesById: Map<string, CategoryItem>,
) => {
  const categoryId = getCategoryId(item);
  const category = categoriesById.get(categoryId);
  const categorySlug = category?.slug || getCategorySlug(item);
  const lensCategorySlugs = new Set([
    "trong-kinh",
    "prescription",
    "blue-light",
    "photochromic",
    "progressive",
    "thin",
  ]);
  if (
    lensCategorySlugs.has(categorySlug) ||
    category?.name?.toLowerCase().startsWith("tròng")
  ) {
    return true;
  }
  const parentId = getParentCategoryId(category);
  return categoriesById.get(parentId)?.slug === "trong-kinh";
};

const productTokens = (
  item: ProductCardItem,
  categoriesById: Map<string, CategoryItem>,
) => {
  const category = categoriesById.get(getCategoryId(item));
  const text = [
    item.name,
    item.slug,
    item.description,
    ...(item.tags || []),
    category?.name,
    category?.slug,
    getCategory(item)?.name,
    getCategorySlug(item),
  ]
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();
  const ignored = new Set([
    "kinh",
    "gong",
    "form",
    "thoi",
    "trang",
    "thiet",
    "ke",
    "phu",
    "hop",
    "hang",
    "ngay",
    "su",
    "dung",
    "giup",
  ]);
  return new Set(
    text
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !ignored.has(token)),
  );
};

export default function UsersProductDetails({ product }: ProductDetailsProps) {
  const { addToCart } = useCart();
  const images =
    product?.images && product.images.length > 0
      ? product.images.map(
          (img: string) => `${process.env.NEXT_PUBLIC_BACKEND_URL}${img}`,
        )
      : product?.image
        ? [`${process.env.NEXT_PUBLIC_BACKEND_URL}${product.image}`]
        : ["/images/no-image.jpg"];

  const [mainImage, setMainImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [sameCategoryProducts, setSameCategoryProducts] = useState<ProductCardItem[]>([]);
  const [suitableProducts, setSuitableProducts] = useState<ProductCardItem[]>([]);
  const [lensProducts, setLensProducts] = useState<ProductCardItem[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);
  const [recommendationsError, setRecommendationsError] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();
  const productId = String(product?._id || product?.id || "");
  const hasProductIdentity = Boolean(product?._id || product?.id || product?.slug);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [productLikeCount, setProductLikeCount] = useState(0);
  const [productLiked, setProductLiked] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [productLikeLoading, setProductLikeLoading] = useState(false);
  const [reviewLikeLoading, setReviewLikeLoading] = useState("");

  const [openSections, setOpenSections] = useState({
    info: true,
    shipping: false,
    warranty: false,
    store: false,
  });

  const refreshReviews = useCallback(async (signal?: AbortSignal) => {
    await Promise.resolve();
    if (signal?.aborted) return;
    if (!productId) {
      setReviewsLoading(false);
      return;
    }
    setReviewsLoading(true);
    setReviewError("");
    try {
      const backend = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
      if (!backend) throw new Error("Không tìm thấy địa chỉ máy chủ.");
      const response = await fetch(
        `${backend}/api/v1/reviews/product/${productId}`,
        {
          cache: "no-store",
          signal,
          headers: session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : undefined,
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể tải đánh giá.");
      }
      if (signal?.aborted) return;
      const data = payload?.data ?? payload;
      setReviews(data.reviews ?? []);
      setReviewCount(Number(data.reviewCount ?? 0));
      setAverageRating(Number(data.averageRating ?? 0));
      setProductLikeCount(Number(data.likeCount ?? 0));
      setProductLiked(Boolean(data.likedByMe));
    } catch (error) {
      if (signal?.aborted) return;
      setReviewError(
        error instanceof Error ? error.message : "Không thể tải đánh giá.",
      );
      setReviews([]);
    } finally {
      if (!signal?.aborted) setReviewsLoading(false);
    }
  }, [productId, session]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => refreshReviews(controller.signal));
    return () => controller.abort();
  }, [refreshReviews]);

  useEffect(() => {
    let isActive = true;

    const loadRecommendations = async () => {
      if (!product) return;
      setRecommendationsLoading(true);
      setRecommendationsError(false);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/products`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error("Unable to load recommendations");
        const data = await response.json();
        const products: ProductCardItem[] = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];

        if (!isActive) {
          return;
        }

        const categoriesById = new Map<string, CategoryItem>();
        [product, ...products].forEach((item: ProductCardItem) => {
          const category = getCategory(item);
          const categoryId = getCategoryId(item);
          if (category && categoryId) {
            categoriesById.set(categoryId, {
              _id: categoryId,
              name: category.name,
              slug: category.slug,
              parent_id: category.parent_id,
            });
          }
        });
        const currentId = getProductIdentity(product);
        const currentCategoryId = getCategoryId(product);
        const currentCategorySlug = getCategorySlug(product);
        const currentCategory = categoriesById.get(currentCategoryId);
        const currentParentId = getParentCategoryId(currentCategory);
        const activeProducts = products.filter(
          (item) =>
            item.status === "ACTIVE" &&
            getProductIdentity(item) !== currentId,
        );
        const exactCategoryProducts = activeProducts.filter(
          (item) =>
            (currentCategoryId &&
              getCategoryId(item) === currentCategoryId) ||
            (!currentCategoryId &&
              currentCategorySlug &&
              getCategorySlug(item) === currentCategorySlug),
        );
        const siblingCategoryProducts = activeProducts.filter((item) => {
          const itemCategory = categoriesById.get(getCategoryId(item));
          return (
            getCategoryId(item) !== currentCategoryId &&
            currentParentId &&
            getParentCategoryId(itemCategory) === currentParentId
          );
        });
        const sameCategory = [
          ...exactCategoryProducts,
          ...siblingCategoryProducts,
          ...activeProducts,
        ]
          .filter(
            (item, index, list) =>
              list.findIndex(
                (candidate) =>
                  getProductIdentity(candidate) === getProductIdentity(item),
              ) === index,
          )
          .slice(0, 4);
        const compatibleLenses = activeProducts
          .filter((item) => isLensProduct(item, categoriesById))
          .slice(0, 4);

        const excludedIds = new Set([
          ...sameCategory.map(getProductIdentity),
          ...compatibleLenses.map(getProductIdentity),
        ]);
        const suitableCandidates = activeProducts.filter(
          (item) =>
            !excludedIds.has(getProductIdentity(item)) &&
            !isLensProduct(item, categoriesById),
        );
        const currentTokens = productTokens(product, categoriesById);
        const scoredSuitable = suitableCandidates
          .map((item) => ({
            item,
            score: [...productTokens(item, categoriesById)].filter((token) =>
              currentTokens.has(token),
            ).length,
          }))
          .sort((left, right) => right.score - left.score)
          .map(({ item }) => item);
        const suitable = [...scoredSuitable, ...suitableCandidates]
          .filter(
            (item, index, list) =>
              list.findIndex(
                (candidate) =>
                  getProductIdentity(candidate) === getProductIdentity(item),
              ) === index,
          )
          .slice(0, 4);

        setSameCategoryProducts(sameCategory);
        setSuitableProducts(suitable);
        setLensProducts(compatibleLenses);
      } catch {
        if (isActive) {
          setRecommendationsError(true);
          setSameCategoryProducts([]);
          setSuitableProducts([]);
          setLensProducts([]);
        }
      } finally {
        if (isActive) setRecommendationsLoading(false);
      }
    };

    if (hasProductIdentity) {
      void loadRecommendations();
    }

    return () => {
      isActive = false;
    };
  }, [
    hasProductIdentity,
    product,
    product?._id,
    product?.id,
    product?.slug,
    product?.category_id,
  ]);

  const handleAddToCart = async () => {
    if (!product) return;
    // 1. chưa login -> đá sang login
    if (status !== "authenticated") {
      router.push(
        `/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

    try {
      await addToCart({
        product_id: {
          _id: product._id,
          name: product.name,
          base_price: Number(product.base_price ?? 0),
          slug: product.slug,
          image: product.image ?? undefined,
        },
        quantity,
        price: Number(product.base_price ?? 0),
      });
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Unable to add to cart.",
      );
    }
  };

  const requireLogin = () => {
    router.push(
      `/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
    );
  };

  const handleProductLike = async () => {
    if (status !== "authenticated") {
      requireLogin();
      return;
    }
    if (!session?.access_token) {
      message.error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }
    if (productLikeLoading) return;

    setProductLikeLoading(true);
    try {
      const backend = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
      if (!backend) throw new Error("Không tìm thấy địa chỉ máy chủ.");
      const response = await fetch(
        `${backend}/api/v1/reviews/product/${productId}/like`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${session.access_token}` },
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể cập nhật lượt thích.");
      }
      const result = payload?.data ?? payload;
      setProductLiked(Boolean(result.liked));
      setProductLikeCount(Number(result.likeCount ?? 0));
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Không thể cập nhật lượt thích.",
      );
    } finally {
      setProductLikeLoading(false);
    }
  };

  const handleReviewSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "authenticated") {
      requireLogin();
      return;
    }
    if (!session?.access_token) {
      message.error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    setReviewSubmitting(true);
    try {
      await fetchReviewRequest("POST", {
        product_id: productId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment("");
      setReviewRating(5);
      message.success("Đánh giá của bạn đã được gửi.");
      await refreshReviews();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Không thể gửi đánh giá.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleReviewLike = async (reviewId: string) => {
    if (status !== "authenticated") {
      requireLogin();
      return;
    }
    if (!session?.access_token) {
      message.error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }
    if (reviewLikeLoading) return;
    setReviewLikeLoading(reviewId);
    try {
      const result = await fetchReviewRequest(
        "POST",
        undefined,
        `${reviewId}/like`,
      );
      setReviews((current) =>
        current.map((review) =>
          review._id === reviewId
            ? {
                ...review,
                likesCount: Number(result.likesCount ?? 0),
                likedByMe: Boolean(result.liked),
              }
            : review,
        ),
      );
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Không thể cập nhật lượt thích.",
      );
    } finally {
      setReviewLikeLoading("");
    }
  };

  const fetchReviewRequest = async (
    method: "POST",
    body?: Record<string, unknown>,
    path = "",
  ) => {
    const backend = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
    if (!backend || !session?.access_token) {
      throw new Error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
    }
    const response = await fetch(
      `${backend}/api/v1/reviews${path ? `/${path}` : ""}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      },
    );
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload?.message || "Yêu cầu không thành công.");
    }
    return payload?.data ?? payload;
  };

  const handleIncrease = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleDecrease = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (!product) {
    return <div>Loading product...</div>;
  }

  return (
    <div className="product-detail-container">
      {/* ================= LEFT ================= */}
      <div className="product-gallery">
        <div className="main-image" onClick={() => setZoom(true)}>
          <Image
            src={mainImage || "/images/no-image.jpg"}
            alt={product?.name || "Sản phẩm"}
            fill
            unoptimized
          />

          <div className="zoom-icon">
            <ZoomInOutlined />
          </div>
        </div>

        <div className="thumbnail-list">
          {images.map((img: string, idx: number) => (
            <div
              key={idx}
              className={`thumb ${mainImage === img ? "active" : ""}`}
              onClick={() => setMainImage(img)}
            >
              <Image
                src={img}
                alt={`thumb-${idx}`}
                width={90}
                height={90}
                unoptimized
              />
            </div>
          ))}
        </div>
      </div>
      {/* ================= RIGHT ================= */}
      <div className="product-info">
        <div className="product-title-row">
          <h1 className="product-title">{product?.name}</h1>
          {productId && product?.name && (
            <WishlistToggleButton
              large
              product={{
                _id: productId,
                name: product.name,
                base_price: Number(product.base_price ?? 0),
                slug: product.slug,
                image: product.image,
                status: product.status,
              }}
            />
          )}
        </div>

        <div className="product-meta">
          <div className="rating">
            {Array.from({ length: 5 }, (_, index) => (
              <StarFilled
                key={index}
                className={index < Math.round(averageRating) ? "" : "rating-star-empty"}
              />
            ))}
          </div>

          <span className="review-count">
            {averageRating.toFixed(1)} ({reviewCount} đánh giá)
          </span>

          <span className="divider">|</span>

          <span className="product-code">
            Mã SP: {product?.id || product?._id}
          </span>
        </div>

        <div className="price-box">
          <div className="price">
            {(product?.base_price ?? 0).toLocaleString("vi-VN")} ₫
          </div>
        </div>

        <button
          type="button"
          className={`product-like-button ${productLiked ? "is-liked" : ""}`}
          onClick={handleProductLike}
          disabled={productLikeLoading}
          aria-pressed={productLiked}
          aria-label={productLiked ? "Bỏ thích sản phẩm" : "Thích sản phẩm"}
        >
          {productLiked ? <HeartFilled /> : <HeartOutlined />}
          <span>{productLikeCount}</span>
          <span>{productLiked ? "Đã thích" : "Yêu thích"}</span>
        </button>

        {/* ================= STOCK ================= */}
        <div className="stock-card">
          <div className="stock-row">
            <span>Tình trạng:</span>

            <strong className="in-stock">
              Còn {product?.stock ?? 0} sản phẩm
            </strong>
          </div>

          <div className="stock-row">
            <span>Chi nhánh còn hàng:</span>

            <strong>
              {product?.branches?.length
                ? product.branches.join(", ")
                : "Toàn hệ thống"}
            </strong>
          </div>
        </div>

        {/* ================= QUANTITY ================= */}
        <div className="cart-box">
          <div className="quantity-box">
            <button onClick={handleDecrease}>
              <MinusOutlined />
            </button>

            <span>{quantity}</span>

            <button onClick={handleIncrease}>
              <PlusOutlined />
            </button>
          </div>

          <button className="add-cart" onClick={handleAddToCart}>
            <ShoppingCartOutlined />
            <span>
              {status !== "authenticated"
                ? "Đăng nhập để mua hàng"
                : "Thêm vào giỏ hàng"}
            </span>
          </button>
        </div>

        {/* ================= BENEFITS ================= */}
        <div className="benefits">
          <div className="benefit-item">🚚 Miễn phí giao hàng toàn quốc</div>

          <div className="benefit-item">🔄 Thu cũ đổi mới lên đến 80%</div>

          <div className="benefit-item">🛡️ Bảo hành chính hãng 12 tháng</div>

          <div className="benefit-item">👁️ Đo mắt miễn phí tại cửa hàng</div>
        </div>

        {/* ================= ACCORDION ================= */}
        <div className="accordion">
          <div className="acc-item">
            <div className="acc-title" onClick={() => toggleSection("info")}>
              <span>Thông tin chi tiết & mô tả</span>
              <span>{openSections.info ? "−" : "+"}</span>
            </div>

            {openSections.info && (
              <div className="acc-content">
                {product?.description || "Đang cập nhật"}
              </div>
            )}
          </div>

          <div className="acc-item">
            <div
              className="acc-title"
              onClick={() => toggleSection("shipping")}
            >
              <span>Chính sách vận chuyển</span>
              <span>{openSections.shipping ? "−" : "+"}</span>
            </div>

            {openSections.shipping && (
              <div className="acc-content">
                Giao hàng toàn quốc từ 2 - 5 ngày làm việc.
              </div>
            )}
          </div>

          <div className="acc-item">
            <div
              className="acc-title"
              onClick={() => toggleSection("warranty")}
            >
              <span>Chế độ bảo hành</span>
              <span>{openSections.warranty ? "−" : "+"}</span>
            </div>

            {openSections.warranty && (
              <div className="acc-content">
                Bảo hành chính hãng 12 tháng trên toàn hệ thống.
              </div>
            )}
          </div>

          <div className="acc-item">
            <div className="acc-title" onClick={() => toggleSection("store")}>
              <span>Tìm cửa hàng</span>
              <span>{openSections.store ? "−" : "+"}</span>
            </div>

            {openSections.store && (
              <div className="acc-content">
                <p>
                  👓 <strong>Lyys Store</strong> nhận lắp các loại tròng kính:
                  <br />
                  Kính cận • Kính viễn • Kính loạn • Kính đa tròng • Tròng siêu
                  mỏng • Kính mát • Kính đổi màu • Tròng chống ánh sáng xanh...
                </p>

                <p>
                  💕 Có <strong>ưu đãi đặc biệt</strong> khi mua gọng kính tại
                  shop.
                </p>

                <p>
                  🎯 Hỗ trợ <strong>đo mắt miễn phí</strong> và{" "}
                  <strong>cắt tròng lấy ngay</strong> tại các chi nhánh.
                  <br />
                  <em>
                    * Riêng Mini Store tại The New Playground Quận 1 chỉ bán
                    gọng kính.
                  </em>
                </p>

                <div className="store-list">
                  <h4>📍 Hệ thống cửa hàng</h4>

                  <ul>
                    <li>203 Nguyễn Thiện Thuật, P. Bàn Cờ (Quận 3)</li>
                    <li>78 Võ Oanh, P. Thạnh Mỹ Tây (Bình Thạnh)</li>
                    <li>317 Nguyễn Thái Bình, P. Bảy Hiền (Tân Bình)</li>
                    <li>101 Thống Nhất, P. Thủ Đức</li>
                    <li>
                      The New Playground, 26 Lý Tự Trọng, P. Sài Gòn (Quận 1)
                      <br />
                      <small>⏰ 10:00 - 21:30 (Chỉ bán gọng kính)</small>
                    </li>
                  </ul>
                </div>

                <p>
                  🕰 <strong>Giờ mở cửa:</strong> 09:30 - 21:30
                </p>

                <p>
                  ☎️ <strong>Hotline:</strong> 0898 703 088 - 0898 702 088
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ================= TAGS ================= */}
        <div className="tags">
          <span className="tag">Thu cũ đổi mới</span>
          <span className="tag">Bảo hành 12 tháng</span>
          <span className="tag">Đo mắt miễn phí</span>
          <span className="tag">Vệ sinh miễn phí</span>

          {product?.tags?.map((tag: string, idx: number) => (
            <span key={idx} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <section className="product-reviews" aria-labelledby="product-reviews-title">
        <div className="product-reviews__heading">
          <div>
            <h2 id="product-reviews-title">Đánh giá sản phẩm</h2>
            <p>
              {reviewCount
                ? `${averageRating.toFixed(1)} / 5 · ${reviewCount} đánh giá`
                : "Chưa có đánh giá. Hãy chia sẻ cảm nhận của bạn."}
            </p>
          </div>
        </div>

        {status === "authenticated" ? (
          <form className="product-review-form" onSubmit={handleReviewSubmit}>
            <label htmlFor="review-comment">Đánh giá của bạn</label>
            <div className="product-review-form__rating" aria-label="Chọn số sao">
              {Array.from({ length: 5 }, (_, index) => {
                const rating = index + 1;
                return (
                  <button
                    key={rating}
                    type="button"
                    className={rating <= reviewRating ? "is-selected" : ""}
                    onClick={() => setReviewRating(rating)}
                    aria-label={`${rating} sao`}
                    aria-pressed={reviewRating === rating}
                  >
                    <StarFilled />
                  </button>
                );
              })}
            </div>
            <textarea
              id="review-comment"
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
              minLength={2}
              maxLength={2000}
              required
            />
            <div className="product-review-form__footer">
              <small>{reviewComment.length}/2000 ký tự</small>
              <button
                type="submit"
                disabled={reviewSubmitting || !reviewComment.trim()}
              >
                {reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="product-review-login"
            onClick={requireLogin}
          >
            Đăng nhập để viết đánh giá
          </button>
        )}

        {reviewsLoading ? (
          <p className="product-reviews__state" role="status">
            Đang tải đánh giá...
          </p>
        ) : reviewError ? (
          <p className="product-reviews__state is-error" role="alert">
            {reviewError}
          </p>
        ) : reviews.length ? (
          <div className="product-review-list">
            {reviews.map((review) => (
              <article className="product-review" key={review._id}>
                <div className="product-review__top">
                  <div>
                    <strong>{review.author?.name || "Khách hàng"}</strong>
                    <div className="product-review__stars" aria-label={`${review.rating} trên 5 sao`}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <StarFilled
                          key={index}
                          className={index < review.rating ? "" : "rating-star-empty"}
                        />
                      ))}
                    </div>
                  </div>
                  <time dateTime={review.createdAt}>
                    {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                  </time>
                </div>
                <p>{review.comment}</p>
                <button
                  type="button"
                  className={`review-like-button ${review.likedByMe ? "is-liked" : ""}`}
                  onClick={() => handleReviewLike(review._id)}
                  disabled={reviewLikeLoading === review._id}
                  aria-pressed={review.likedByMe}
                >
                  {review.likedByMe ? <HeartFilled /> : <HeartOutlined />}
                  Hữu ích ({review.likesCount})
                </button>
              </article>
            ))}
          </div>
        ) : (
          <p className="product-reviews__state">Chưa có đánh giá nào.</p>
        )}
      </section>

      <RecommendationSection
        title="Sản phẩm cùng loại"
        products={sameCategoryProducts}
        loading={hasProductIdentity && recommendationsLoading}
        error={recommendationsError}
        emptyMessage="Hiện chưa có sản phẩm cùng loại."
      />
      <RecommendationSection
        title="Sản phẩm thích hợp"
        products={suitableProducts}
        loading={hasProductIdentity && recommendationsLoading}
        error={recommendationsError}
        emptyMessage="Hiện chưa có sản phẩm phù hợp."
      />
      <RecommendationSection
        title="Tròng kính đi kèm"
        products={lensProducts}
        loading={hasProductIdentity && recommendationsLoading}
        error={recommendationsError}
        emptyMessage="Hiện chưa có tròng kính tương thích."
      />
      {/* ================= ZOOM ================= */}
      {zoom && (
        <div className="zoom-modal" onClick={() => setZoom(false)}>
          <div className="zoom-content">
            <Image
              src={mainImage || "/images/no-image.jpg"}
              alt="zoom"
              fill
              unoptimized
            />
          </div>
        </div>
      )}
    </div>
  );
}
