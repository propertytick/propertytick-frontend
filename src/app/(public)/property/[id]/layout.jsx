export async function generateMetadata({ params }) {
  const { id } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://propertytick-backend.onrender.com/api/v1';
  const ogImageUrl = `${apiUrl}/properties/${id}/og-card.png`;

  try {
    const res = await fetch(`${apiUrl}/properties/${id}`, { cache: 'no-store' });
    const json = await res.json();
    const property = json?.data?.property;

    if (!property) {
      return {
        title: 'PropertyTick | Verified Property',
        openGraph: {
          images: [{ url: ogImageUrl, width: 1080, height: 1350, type: 'image/png' }],
        },
      };
    }

    const owner = property.listedBy || property.owner || {};
    const dealerName = owner.fullName || 'Verified Partner';
    const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
    const title = `${property.title} | PropertyTick.com`;
    const description = `👤 ${dealerName}${cleanPhone ? ` • 📞 +91 ${cleanPhone}` : ''} • 🔒 Secure & OTP Verified • PropertyTick.com`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `https://propertytick.com/property/${id}`,
        siteName: 'PropertyTick.com',
        type: 'website',
        images: [
          {
            url: ogImageUrl,
            secureUrl: ogImageUrl,
            width: 1080,
            height: 1350,
            type: 'image/png',
            alt: property.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [ogImageUrl],
      },
    };
  } catch {
    return {
      title: 'PropertyTick | Verified Property',
      openGraph: {
        images: [{ url: ogImageUrl, width: 1080, height: 1350, type: 'image/png' }],
      },
    };
  }
}

export default function PropertyLayout({ children }) {
  return children;
}