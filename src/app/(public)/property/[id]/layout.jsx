export async function generateMetadata({ params }) {
  const { id } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://propertytick-backend.onrender.com/api/v1';
  const siteUrl = 'https://propertytick.com';

  try {
    const res = await fetch(`${apiUrl}/properties/${id}`, { cache: 'no-store' });
    const json = await res.json();
    const property = json?.data?.property;

    if (!property) {
      return {
        title: 'Verified Property | PropertyTick.com',
        description: 'Secure & OTP Verified • PropertyTick.com',
      };
    }

    const owner = property.listedBy || property.owner || {};
    const dealerName = (owner.fullName || 'Verified Partner').replace(/[^a-zA-Z0-9 .\-]/g, '').trim() || 'Verified Partner';
    const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
    const city = [property.location?.city, property.location?.state]
      .filter(Boolean)
      .join(', ')
      .replace(/[^a-zA-Z0-9 ,.\-]/g, '')
      .trim() || 'India';
    const size = `${property.area?.value || 0} ${property.area?.unit || ''}`.replace(/[^a-zA-Z0-9 .]/g, '').trim();
    const purpose = property.listingPurpose === 'rent' ? 'FOR RENT' : 'FOR SALE';
    const propType = (property.propertyType || 'Property').toUpperCase().replace(/[^A-Z0-9 ]/g, '');

    let ogImage = property.photos?.[0] || `${siteUrl}/logo.png`;

    if (ogImage.includes('res.cloudinary.com') && ogImage.includes('/upload/')) {
      const topText = encodeURIComponent(`PropertyTick.com  |  ${purpose}  |  Verified`);
      const bottomText = encodeURIComponent(`${propType} - ${size} - ${city}  |  ${dealerName}${cleanPhone ? ` (+91 ${cleanPhone})` : ''}`);

      ogImage = ogImage.replace(
        '/upload/',
        `/upload/w_1080,h_1080,c_fill,g_auto/e_gradient_fade,y_-0.35,b_rgb:0f172a/e_gradient_fade,y_0.42,b_rgb:0f172a/l_text:Arial_32_bold:${topText},co_white,g_north,y_28/l_text:Arial_26_bold:${bottomText},co_rgb:fde68a,g_south,y_28/f_jpg,q_85/`
      );
    }

    const title = `${property.title} | PropertyTick.com`;
    const description = `👤 ${dealerName}${cleanPhone ? ` • 📞 +91 ${cleanPhone}` : ''} • 🔒 Secure & OTP Verified • PropertyTick.com`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${siteUrl}/property/${id}`,
        siteName: 'PropertyTick.com',
        type: 'website',
        images: [
          {
            url: ogImage,
            secureUrl: ogImage,
            width: 1080,
            height: 1080,
            type: 'image/jpeg',
            alt: property.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [ogImage],
      },
    };
  } catch {
    return {
      title: 'Verified Property | PropertyTick.com',
      description: '🔒 Secure & OTP Verified • PropertyTick.com',
    };
  }
}

export default function PropertyLayout({ children }) {
  return children;
}