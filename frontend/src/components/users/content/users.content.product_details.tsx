"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCartOutlined,
  MinusOutlined,
  PlusOutlined,
  ZoomInOutlined,
  StarFilled,
} from "@ant-design/icons";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import "@/static/css/users/users.content.product_details.css";

interface ProductDetailsProps {
  product: any;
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

type CategoryItem = {
  _id?: string;
  id?: string;
  name?: string;
  slug?: string;
  parent_id?: string | { _id?: string } | null;
};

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
    <Link href={href} className="related-card">
      <Image
        src={imageSrc}
        alt={item?.name || "Sản phẩm"}
        width={180}
        height={180}
        unoptimized
        sizes="(max-width: 768px) 100vw, 180px"
      />

      <div className="related-info">
        <p
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item?.name || "Sản phẩm"}
        </p>

        <span>{price.toLocaleString("vi-VN")} ₫</span>
        <small
          className={`related-status status-${item.status?.toLowerCase() || "unknown"}`}
        >
          {statusLabel}
        </small>
      </div>
    </Link>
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
  const images =
    product?.images?.length > 0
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

  const [openSections, setOpenSections] = useState({
    info: true,
    shipping: false,
    warranty: false,
    store: false,
  });

  useEffect(() => {
    let isActive = true;

    const loadRecommendations = async () => {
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

    if (product?._id || product?.id || product?.slug) {
      void loadRecommendations();
    } else {
      setRecommendationsLoading(false);
    }

    return () => {
      isActive = false;
    };
  }, [product?._id, product?.id, product?.slug, product?.category_id]);

  const handleAddToCart = async () => {
    // 1. chưa login -> đá sang login
    if (status !== "authenticated") {
      router.push(
        `/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }

    try {
      const token =
        session?.access_token || (session as any)?.user?.access_token;

      if (!token) {
        router.push(`/auth/login`);
        return;
      }

      const cleanToken = token.replace("Bearer ", "");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/carts/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cleanToken}`,
          },
          body: JSON.stringify({
            product_id: product._id,
            quantity,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || "Add to cart failed");
    } catch (err) {
      console.error(err);
    }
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
            alt={product?.name}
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
        <h1 className="product-title">{product?.name}</h1>

        <div className="product-meta">
          <div className="rating">
            <StarFilled />
            <StarFilled />
            <StarFilled />
            <StarFilled />
            <StarFilled />
          </div>

          <span className="review-count">(124 đánh giá)</span>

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

      <RecommendationSection
        title="Sản phẩm cùng loại"
        products={sameCategoryProducts}
        loading={recommendationsLoading}
        error={recommendationsError}
        emptyMessage="Hiện chưa có sản phẩm cùng loại."
      />
      <RecommendationSection
        title="Sản phẩm thích hợp"
        products={suitableProducts}
        loading={recommendationsLoading}
        error={recommendationsError}
        emptyMessage="Hiện chưa có sản phẩm phù hợp."
      />
      <RecommendationSection
        title="Tròng kính đi kèm"
        products={lensProducts}
        loading={recommendationsLoading}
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
