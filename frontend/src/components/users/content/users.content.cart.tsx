"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { Alert, Button } from "antd";
import type { ReactNode } from "react";
import { useSession } from "next-auth/react";
import "../../../static/css/users/users.content.cart.css";

interface CartProduct {
  _id?: string;
  name?: string;
  base_price?: number;
  slug?: string;
  image?: string;
}

interface CartItem {
  product_id: CartProduct | null;
  quantity: number;
  price: number;
}

interface CartContextType {
  items: CartItem[];
  total_quantity: number;
  total_price: number;
  addToCart: (item: CartItem) => Promise<void>;
  setCart: (items: CartItem[]) => void;
  clearCart: () => void;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  removeMany: (productIds: string[]) => Promise<void>;
  selectedIds: string[];
  toggleSelectItem: (productId: string) => void;
  toggleSelectAll: () => void;
  isAllSelected: boolean;
  selectedTotalQuantity: number;
  selectedSubtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

interface CartResponse {
  items?: CartItem[];
  total_quantity?: number;
  total_price?: number;
}

const normalizeCartPayload = (payload: unknown) => {
  const response =
    typeof payload === "object" && payload !== null
      ? (payload as { data?: unknown })
      : {};
  const rawCart = response.data ?? payload;
  const cart =
    typeof rawCart === "object" && rawCart !== null
      ? (rawCart as CartResponse)
      : {};

  return {
    items: Array.isArray(cart?.items) ? cart.items : [],
    total_quantity: Number(cart?.total_quantity ?? 0),
    total_price: Number(cart?.total_price ?? 0),
  };
};

const getImageUrl = (image?: string) => {
  if (!image) return "/images/product-placeholder.svg";

  if (/^https?:\/\//i.test(image)) return image;

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
  const imagePath = image.startsWith("/") ? image : `/${image}`;
  return backendUrl ? `${backendUrl}${imagePath}` : imagePath;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const pendingAddsRef = useRef(0);
  const addQueueRef = useRef<Promise<void>>(Promise.resolve());
  const cartMutationVersionRef = useRef(0);

  const authToken = (
    session?.access_token ||
    (session as { user?: { access_token?: string } } | null)?.user?.access_token ||
    (typeof window !== "undefined"
      ? localStorage.getItem("access_token") || localStorage.getItem("token")
      : "") ||
    ""
  ).replace(/^Bearer\s+/i, "");

  const total_quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const total_price = items.reduce(
    (sum, item) => sum + item.quantity * Number(item.price ?? 0),
    0,
  );

  const selectedItems = useMemo(
    () =>
      items.filter((item) => {
        const productId = item.product_id?._id ?? "";
        return selectedIds.includes(productId);
      }),
    [items, selectedIds],
  );

  const selectedTotalQuantity = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const selectedSubtotal = selectedItems.reduce(
    (sum, item) => sum + item.quantity * Number(item.price ?? 0),
    0,
  );

  const isAllSelected =
    items.length > 0 &&
    items.every((item) => {
      const productId = item.product_id?._id ?? "";
      return !!productId && selectedIds.includes(productId);
    });

  useEffect(() => {
    if (status !== "authenticated") {
      setItems([]);
      setSelectedIds([]);
      return;
    }

    let active = true;
    const fetchCart = async () => {
      if (!authToken) return;
      const requestVersion = cartMutationVersionRef.current;

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/carts`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          },
        );

        const payload = await res.json().catch(() => null);

        if (res.ok) {
          const nextCart = normalizeCartPayload(payload);
          if (active && requestVersion === cartMutationVersionRef.current) {
            setItems(nextCart.items);
          }
        }
      } catch (error) {
        console.error("FETCH CART ERROR:", error);
      }
    };

    fetchCart();
    return () => {
      active = false;
    };
  }, [authToken, status]);

  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((id) =>
        items.some((item: CartItem) => (item.product_id?._id ?? "") === id),
      ),
    );
  }, [items]);

  const syncCartFromResponse = (payload: unknown) => {
    const nextCart = normalizeCartPayload(payload);
    setItems(nextCart.items);
    setSelectedIds((prev) =>
      prev.filter((id) =>
        nextCart.items.some(
          (item: CartItem) => (item.product_id?._id ?? "") === id,
        ),
      ),
    );
  };

  const addToCart = async (item: CartItem) => {
    const productId = item.product_id?._id;
    if (!authToken || !productId || item.quantity < 1) {
      throw new Error("A signed-in user and valid product are required.");
    }

    cartMutationVersionRef.current += 1;
    pendingAddsRef.current += 1;
    setItems((currentItems) => {
      const existing = currentItems.find(
        (currentItem) => currentItem.product_id?._id === productId,
      );

      if (existing) {
        return currentItems.map((currentItem) =>
          currentItem.product_id?._id === productId
            ? { ...currentItem, quantity: currentItem.quantity + item.quantity }
            : currentItem,
        );
      }

      return [...currentItems, item];
    });

    const request = addQueueRef.current.then(async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/carts/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            product_id: productId,
            quantity: item.quantity,
          }),
        },
      );

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          payload?.message || "Unable to add this product to your cart.",
        );
      }

      pendingAddsRef.current -= 1;
      if (pendingAddsRef.current === 0) {
        syncCartFromResponse(payload);
      }
    });
    addQueueRef.current = request.then(
      () => undefined,
      () => undefined,
    );

    try {
      await request;
    } catch (error) {
      pendingAddsRef.current -= 1;
      setItems((currentItems) =>
        currentItems
          .map((currentItem) =>
            currentItem.product_id?._id === productId
              ? {
                  ...currentItem,
                  quantity: currentItem.quantity - item.quantity,
                }
              : currentItem,
          )
          .filter((currentItem) => currentItem.quantity > 0),
      );
      throw error;
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!authToken || !productId || quantity < 1) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/carts/items/${productId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ quantity }),
        },
      );

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        console.error("UPDATE CART ERROR:", payload);
        return;
      }

      syncCartFromResponse(payload);
    } catch (error) {
      console.error("UPDATE CART ERROR:", error);
    }
  };

  const removeItem = async (productId: string) => {
    if (!authToken || !productId) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/carts/items/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        },
      );

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        console.error("REMOVE CART ITEM ERROR:", payload);
        return;
      }

      syncCartFromResponse(payload);
    } catch (error) {
      console.error("REMOVE CART ITEM ERROR:", error);
    }
  };

  const removeMany = async (productIds: string[]) => {
    if (!authToken || productIds.length === 0) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/carts/items`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ productIds }),
        },
      );

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        console.error("REMOVE CART ITEMS ERROR:", payload);
        return;
      }

      syncCartFromResponse(payload);
    } catch (error) {
      console.error("REMOVE CART ITEMS ERROR:", error);
    }
  };

  const setCart = (newItems: CartItem[]) => {
    setItems(newItems);
    setSelectedIds([]);
  };

  const clearCart = () => {
    setItems([]);
    setSelectedIds([]);
  };

  const toggleSelectItem = (productId: string) => {
    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
      return;
    }

    const nextIds = items
      .map((item) => item.product_id?._id)
      .filter((id): id is string => Boolean(id));

    setSelectedIds(nextIds);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        total_quantity,
        total_price,
        addToCart,
        setCart,
        clearCart,
        updateQuantity,
        removeItem,
        removeMany,
        selectedIds,
        toggleSelectItem,
        toggleSelectAll,
        isAllSelected,
        selectedTotalQuantity,
        selectedSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);

  if (!ctx) {
    return {
      items: [],
      total_quantity: 0,
      total_price: 0,
      addToCart: async () => {},
      setCart: () => {},
      clearCart: () => {},
      updateQuantity: async () => {},
      removeItem: async () => {},
      removeMany: async () => {},
      selectedIds: [],
      toggleSelectItem: () => {},
      toggleSelectAll: () => {},
      isAllSelected: false,
      selectedTotalQuantity: 0,
      selectedSubtotal: 0,
    };
  }

  return ctx;
};

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeMany,
    selectedIds,
    toggleSelectItem,
    toggleSelectAll,
    isAllSelected,
    selectedTotalQuantity,
    selectedSubtotal,
  } = useCart();
  const canCheckout = items.length > 0 && selectedIds.length > 0;

  const handleIncrease = (item: CartItem) => {
    const productId = item.product_id?._id;

    if (!productId) return;

    updateQuantity(productId, item.quantity + 1);
  };

  const handleDecrease = (item: CartItem) => {
    const productId = item.product_id?._id;

    if (!productId || item.quantity <= 1) return;

    updateQuantity(productId, item.quantity - 1);
  };

  return (
    <div className="cart-page">
      <h1 className="cart-title">Giỏ hàng của bạn</h1>

      {items.length === 0 ? (
        <div className="empty-cart">
          <p>🛒 Chưa có sản phẩm nào trong giỏ hàng</p>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-left">
            <div className="cart-header">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={toggleSelectAll}
              />

              <span>Sản phẩm</span>

              <span>Đơn giá</span>

              <span>Số lượng</span>

              <span>Còn lại</span>

              <span>Thành tiền</span>
            </div>

            {items.map((item, index) => {
              const productId = item.product_id?._id ?? "";
              const isSelected = !!productId && selectedIds.includes(productId);
              const unitPrice = Number(item.price ?? 0);

              return (
                <div key={productId || index} className="cart-item">
                  <div className="cart-product">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectItem(productId)}
                    />

                    <Image
                      src={getImageUrl(item.product_id?.image)}
                      alt={item.product_id?.name || "Product image"}
                      className="cart-image"
                      width={84}
                      height={84}
                      unoptimized
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = "/images/product-placeholder.svg";
                      }}
                    />

                    <div className="cart-info">
                      <h4>{item.product_id?.name || "Sản phẩm"}</h4>

                      <p>Mã SP: {productId}</p>
                    </div>
                  </div>

                  <div className="cart-price">
                    {unitPrice.toLocaleString("vi-VN")}đ
                  </div>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      onClick={() => handleDecrease(item)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button type="button" onClick={() => handleIncrease(item)}>
                      +
                    </button>
                  </div>

                  <div className="cart-stock">Còn hàng</div>

                  <div className="cart-total">
                    {(unitPrice * item.quantity).toLocaleString("vi-VN")}đ
                  </div>
                </div>
              );
            })}

            <div className="cart-actions">
              <button
                type="button"
                className="delete-selected"
                onClick={() => removeMany(selectedIds)}
                disabled={selectedIds.length === 0}
              >
                Xóa sản phẩm đã chọn
              </button>

              <button type="button" className="continue-shopping">
                Tiếp tục mua hàng
              </button>
            </div>
          </div>

          <div className="cart-right">
            <div className="order-summary">
              <h2>Tóm tắt đơn hàng</h2>

              <hr />

              <div className="summary-row">
                <span>Tổng số lượng</span>
                <span>{selectedTotalQuantity}</span>
              </div>

              <div className="summary-row">
                <span>Tạm tính</span>

                <span>{selectedSubtotal.toLocaleString("vi-VN")}đ</span>
              </div>

              <div className="summary-row total">
                <span>Tổng cộng</span>

                <span>{selectedSubtotal.toLocaleString("vi-VN")}đ</span>
              </div>

              {canCheckout ? (
                <Link href="/orders" className="checkout-link">
                  <Button type="primary" className="checkout-btn">
                    Thanh toán
                  </Button>
                </Link>
              ) : (
                <Button type="primary" className="checkout-btn" disabled>
                  Thanh toán
                </Button>
              )}
              {!canCheckout && (
                <Alert
                  type="warning"
                  showIcon
                  message="Vui lòng chọn ít nhất một sản phẩm để thanh toán."
                  style={{ marginTop: 12 }}
                />
              )}

              <div className="payment-methods">
                <h4>Chấp nhận thanh toán</h4>

                <div className="payment-icons">
                  <span>🏦 Ngân hàng</span>
                  <span>📱 MoMo</span>
                  <span>💳 Visa</span>
                  <span>💳 MasterCard</span>
                  <span>💰 ZaloPay</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
