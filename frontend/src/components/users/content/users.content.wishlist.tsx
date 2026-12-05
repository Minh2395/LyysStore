"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { HeartFilled, HeartOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { Button, message } from "antd";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { sendRequest } from "@/utils/api";
import { useCart } from "./users.content.cart";
import "../../../static/css/users/users.content.wishlist.css";

export interface WishlistProduct {
  _id: string;
  name: string;
  base_price?: number;
  slug?: string;
  image?: string | null;
  status?: string;
}

interface WishlistContextValue {
  products: WishlistProduct[];
  isSaved: (productId: string) => boolean;
  toggleSaved: (product: WishlistProduct) => Promise<void>;
  loading: boolean;
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/wishlist`;
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const token = session?.access_token;
  const visibleProducts = useMemo(
    () => (status === "authenticated" ? products : []),
    [products, status],
  );

  useEffect(() => {
    if (status !== "authenticated" || !token) return;

    let active = true;
    void Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      try {
        const response = await sendRequest<{
          data: Array<{ product?: WishlistProduct | null }>;
        }>({
          url: api,
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) {
          setProducts(
            response.data
              .map((entry) => entry.product)
              .filter((product): product is WishlistProduct => Boolean(product)),
          );
        }
      } catch (error: unknown) {
        if (active) {
          message.error(
            error instanceof Error
              ? `Không thể tải danh sách yêu thích: ${error.message}`
              : "Không thể tải danh sách yêu thích.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [status, token]);

  const toggleSaved = useCallback(
    async (product: WishlistProduct) => {
      if (!token) {
        message.info("Vui lòng đăng nhập để lưu sản phẩm yêu thích.");
        router.push("/auth/login");
        return;
      }

      const alreadySaved = products.some((item) => item._id === product._id);
      try {
        if (alreadySaved) {
          await sendRequest({
            url: `${api}/${product._id}`,
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          setProducts((current) =>
            current.filter((item) => item._id !== product._id),
          );
          message.success("Đã xóa sản phẩm khỏi danh sách yêu thích.");
        } else {
          await sendRequest({
            url: api,
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: { product_id: product._id },
          });
          setProducts((current) =>
            current.some((item) => item._id === product._id)
              ? current
              : [...current, product],
          );
          message.success("Đã thêm sản phẩm vào danh sách yêu thích.");
        }
      } catch (error) {
        message.error(
          error instanceof Error
            ? `Không thể cập nhật danh sách yêu thích: ${error.message}`
            : "Không thể cập nhật danh sách yêu thích.",
        );
      }
    },
    [products, router, token],
  );

  const value = useMemo(
    () => ({
      products: visibleProducts,
      loading,
      isSaved: (productId: string) =>
        visibleProducts.some((product) => product._id === productId),
      toggleSaved,
    }),
    [loading, toggleSaved, visibleProducts],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}

export function WishlistToggleButton({
  product,
  large = false,
}: {
  product: WishlistProduct;
  large?: boolean;
}) {
  const { isSaved, toggleSaved } = useWishlist();
  const saved = isSaved(product._id);

  return (
    <button
      type="button"
      className={`wishlist-toggle-button${large ? " wishlist-toggle-button--large" : ""}${saved ? " is-saved" : ""}`}
      aria-label={saved ? "Xóa khỏi danh sách yêu thích" : "Thêm vào danh sách yêu thích"}
      aria-pressed={saved}
      title={saved ? "Đã lưu vào danh sách yêu thích" : "Thêm vào danh sách yêu thích"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void toggleSaved(product);
      }}
    >
      {saved ? <HeartFilled /> : <HeartOutlined />}
    </button>
  );
}

export default function WishlistPageContent() {
  const { products, loading } = useWishlist();
  const { addToCart } = useCart();

  return (
    <main className="wishlist-page">
      <header className="wishlist-page__header">
        <h1>Sản phẩm yêu thích</h1>
        <p>{products.length} sản phẩm đã lưu</p>
      </header>
      {loading ? (
        <p role="status">Đang tải danh sách yêu thích...</p>
      ) : products.length === 0 ? (
        <div className="wishlist-empty">
          <HeartOutlined />
          <h2>Danh sách yêu thích đang trống</h2>
          <p>Hãy lưu những sản phẩm bạn quan tâm để xem lại sau.</p>
          <Link href="/products">Khám phá sản phẩm</Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {products.map((product) => (
            <article key={product._id} className="wishlist-card">
              <Link href={`/products/${product._id}`} className="wishlist-card__link">
                <div className="wishlist-card__image aspect-square">
                  <Image
                    src={
                      product.image
                        ? /^https?:\/\//i.test(product.image)
                          ? product.image
                          : `${process.env.NEXT_PUBLIC_BACKEND_URL}${product.image}`
                        : "/images/no-image.jpg"
                    }
                    alt={product.name}
                    fill
                    sizes="(max-width: 720px) 100vw, 25vw"
                    className="object-cover object-center"
                    unoptimized
                  />
                </div>
                <h2>{product.name}</h2>
                <strong>
                  {Number(product.base_price ?? 0).toLocaleString("vi-VN")} ₫
                </strong>
              </Link>
              <WishlistToggleButton product={product} />
              <Button
                className="wishlist-card__cart"
                icon={<ShoppingCartOutlined />}
                onClick={async () => {
                  try {
                    await addToCart({
                      product_id: { ...product, image: product.image ?? undefined },
                      quantity: 1,
                      price: Number(product.base_price ?? 0),
                    });
                    message.success("Đã thêm sản phẩm vào giỏ hàng.");
                  } catch (error) {
                    message.error(
                      error instanceof Error
                        ? error.message
                        : "Không thể thêm sản phẩm vào giỏ hàng.",
                    );
                  }
                }}
              >
                Thêm vào giỏ
              </Button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
