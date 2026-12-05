"use client";

import { Button, Divider, Form, Input, notification } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import Link from "next/link";
import { getProviders, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import "../../static/css/auth/login.css";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF } from "react-icons/fa";

import ModalReactive from "./modal.reactive";
import ModalChangePassword from "./modal.change.password";

const Login = () => {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [changePassword, setChangePassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState("");

  const [form] = Form.useForm();

  const loginBanner = `${process.env.NEXT_PUBLIC_BACKEND_URL}/uploads/banners/login-banner.png`;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get("error");
    if (oauthError) {
      const description =
        oauthError === "AccessDenied"
          ? "Bạn đã hủy đăng nhập hoặc chưa cấp quyền truy cập."
          : oauthError === "OAuthAccountNotLinked"
            ? "Email này đã được đăng ký bằng phương thức khác. Hãy đăng nhập bằng phương thức đó trước."
            : oauthError === "Configuration" || oauthError === "OAuthSignin"
              ? "Cấu hình OAuth chưa hợp lệ. Vui lòng kiểm tra Client ID, Client Secret và địa chỉ callback của nhà cung cấp."
              : "Không thể hoàn tất đăng nhập mạng xã hội. Vui lòng thử lại.";
      notification.error({ message: "Đăng nhập thất bại", description });
      window.history.replaceState({}, "", window.location.pathname);
      return;
    }

    if (params.get("oauth") === "success") {
      void fetch("/api/auth/session")
        .then((response) => response.json())
        .then((session) => {
          if (!session?.access_token) {
            notification.error({
              message: "Đăng nhập thất bại",
              description: "Không nhận được phiên đăng nhập từ máy chủ.",
            });
            router.replace("/auth/login");
            return;
          }
          router.replace(
            session.user?.role === "ADMIN" ? "/dashboard" : "/home",
          );
          router.refresh();
        })
        .catch(() => {
          notification.error({
            message: "Đăng nhập thất bại",
            description: "Không thể tải phiên đăng nhập.",
          });
          router.replace("/auth/login");
        });
    }
  }, [router]);

  const getSafeCallbackUrl = () => {
    const value = new URLSearchParams(window.location.search).get(
      "callbackUrl",
    );
    return value?.startsWith("/") && !value.startsWith("//") ? value : "/home";
  };

  const handleOAuthLogin = async (provider: "google" | "facebook") => {
    setOauthLoading(provider);
    try {
      const providers = await getProviders();
      if (!providers?.[provider]) {
        notification.error({
          message: "Chưa cấu hình đăng nhập",
          description: `Đăng nhập bằng ${provider === "google" ? "Google" : "Facebook"} hiện chưa được cấu hình.`,
        });
        return;
      }
      await signIn(provider, { callbackUrl: "/auth/login?oauth=success" });
    } catch (error) {
      notification.error({
        message: "Không thể kết nối",
        description:
          error instanceof Error
            ? error.message
            : "Vui lòng thử đăng nhập lại.",
      });
    } finally {
      setOauthLoading("");
    }
  };

  const onFinish = async (values: { email: string; password: string }) => {
    const { email, password } = values;

    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!res || res.error) {
        notification.error({
          message: "Login failed",
          description: res?.error || "Unknown error",
        });

        if (res?.error === "InActiveAccountError") {
          setIsModalOpen(true);
          setUserEmail(email);
        }

        return;
      }

      await new Promise((r) => setTimeout(r, 300));

      // lấy session sau login
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();

      const role = session?.user?.role;

      notification.success({
        message: "Login successful",
      });

      form.resetFields();

      if (role === "ADMIN") {
        router.push("/dashboard");
      } else {
        router.push(getSafeCallbackUrl());
      }

      router.refresh();
    } catch (error) {
      notification.error({
        message: "System error",
        description:
          error instanceof Error ? error.message : "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login-page">
        {/* Banner bên trái */}
        <div className="login-banner">
          <img
            src={loginBanner}
            alt="Login Banner"
            className="login-banner-image"
          />
        </div>

        {/* Form bên phải */}
        <div className="login-content">
          <div className="login-title">
            <h2>Đăng nhập</h2>
            <p>Hãy đăng nhập để được hưởng đặc quyền riêng dành cho bạn</p>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            className="login-form"
          >
            <Form.Item
              label="TÀI KHOẢN"
              name="email"
              rules={[
                {
                  required: true,
                  message: "Vui lòng nhập email!",
                },
              ]}
            >
              <Input placeholder="Nhập tài khoản" />
            </Form.Item>

            <Form.Item
              label="MẬT KHẨU"
              name="password"
              rules={[
                {
                  required: true,
                  message: "Vui lòng nhập mật khẩu!",
                },
              ]}
            >
              <Input.Password placeholder="Nhập mật khẩu" />
            </Form.Item>

            <div className="remember-row">
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Lưu tài khoản</label>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="login-btn"
            >
              Đăng nhập
            </Button>
          </Form>

          <div className="forgot-password">
            <Button type="link" onClick={() => setChangePassword(true)}>
              Quên mật khẩu ?
            </Button>
          </div>

          <Divider>
            <span style={{ color: "#999" }}>Hoặc</span>
          </Divider>

          <div className="social-login">
            <Button
              block
              size="large"
              className="google-btn"
              loading={oauthLoading === "google"}
              disabled={Boolean(oauthLoading)}
              onClick={() => void handleOAuthLogin("google")}
            >
              <span className="social-icon">
                <FcGoogle />
              </span>

              <span className="social-text">Đăng nhập bằng Google</span>
            </Button>

            <Button
              block
              size="large"
              className="facebook-btn"
              loading={oauthLoading === "facebook"}
              disabled={Boolean(oauthLoading)}
              onClick={() => void handleOAuthLogin("facebook")}
            >
              <span className="social-icon">
                <FaFacebookF />
              </span>

              <span className="social-text">Đăng nhập bằng Facebook</span>
            </Button>
          </div>

          <div className="register-link">
            <p>Bạn chưa có tài khoản?</p>

            <Link href="/auth/register">Đăng ký ngay</Link>
          </div>

          <div className="back-home">
            <Link href="/home">
              <ArrowLeftOutlined />
              Quay lại trang chủ
            </Link>
          </div>
        </div>
      </div>

      <ModalReactive
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        userEmail={userEmail}
      />

      <ModalChangePassword
        isModalOpen={changePassword}
        setIsModalOpen={setChangePassword}
      />
    </>
  );
};

export default Login;
