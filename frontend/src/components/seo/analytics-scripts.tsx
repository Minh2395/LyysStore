import Script from "next/script";

const analyticsId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
const tagManagerId = process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID;
const validAnalyticsId = analyticsId && /^G-[A-Z0-9]+$/i.test(analyticsId);
const validTagManagerId = tagManagerId && /^GTM-[A-Z0-9]+$/i.test(tagManagerId);

export default function AnalyticsScripts() {
  if (validTagManagerId) {
    const id = JSON.stringify(tagManagerId);
    return (
      <Script
        id="google-tag-manager"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${id});`,
        }}
      />
    );
  }

  if (!validAnalyticsId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
        strategy="afterInteractive"
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(analyticsId)});`,
        }}
      />
    </>
  );
}
