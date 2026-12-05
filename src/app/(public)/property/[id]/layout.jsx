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
    const dealerName = owner.fullName || 'Verified Partner';
    const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
    const city = [property.location?.city, property.location?.state].filter(Boolean).join(', ') || 'India';
    const size = `${property.area?.value || 0} ${property.area?.unit || ''}`.trim();
    const purpose = property.listingPurpose === 'rent' ? 'FOR RENT' : 'FOR SALE';
    const propType = (property.propertyType || 'Property').toUpperCase();

    let ogImage = property.photos?.[0] || `${siteUrl}/logo.png`;

    // Safe & 100% working Cloudinary Portrait (1080x1350) transformation
    if (ogImage.includes('res.cloudinary.com') && ogImage.includes('/upload/')) {
      ogImage = ogImage.replace(
        '/upload/',
        '/upload/w_1080,h_1350,c_fill,g_auto,f_jpg,q_85/'
      );
    }

    const title = `${property.title} (${propType} • ${size} • ${city} • ${purpose})`;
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
            height: 1350,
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