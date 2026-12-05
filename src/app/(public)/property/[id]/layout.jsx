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
        description: 'Secure & OTP Verify Property Website • PropertyTick.com',
      };
    }

    const owner = property.listedBy || property.owner || {};
    const safeText = (str, fallback = '') =>
      String(str || fallback)
        .replace(/[^a-zA-Z0-9 .\-+]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || fallback;

    const dealerName = safeText(owner.fullName, 'Verified Partner').slice(0, 24);
    const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
    const city = safeText([property.location?.city, property.location?.state].filter(Boolean).join(' - '), 'India').slice(0, 24);
    const size = safeText(`${property.area?.value || 0} ${property.area?.unit || ''}`, 'Verified Size').slice(0, 20);
    const propTitle = safeText(property.title, 'Verified Property').slice(0, 32);
    const purpose = property.listingPurpose === 'rent' ? 'FOR RENT' : 'FOR SALE';
    const propType = safeText(property.propertyType, 'PROPERTY').toUpperCase().slice(0, 16);

    const role = String(owner?.role || '').toLowerCase();
    const isRent = property?.listingPurpose === 'rent';
    const isProject =
      role === 'colonizer' ||
      role === 'builder' ||
      property?.propertyType === 'project' ||
      Boolean(property?.projectName || property?.isProject);
    const roleLabel = isProject
      ? 'CONTACT PERSON'
      : role === 'broker' || role === 'agent' || role === 'dealer'
      ? isRent
        ? 'RENT DEALER'
        : 'PROPERTY DEALER'
      : 'CONTACT';
	
	
    // 420+ Dynamic Rich Background Colors
    const idSeed = parseInt(String(id).slice(-6), 16) || 0;
    const randomSeed = Math.floor(Math.random() * 420);
    const hue = (idSeed + randomSeed) % 360;
    const sat = 72 + (randomSeed % 18);
    const light = 18 + (randomSeed % 10);

    const hslToHex = (h, s, l) => {
      l /= 100;
      const a = (s * Math.min(l, 1 - l)) / 100;
      const f = (n) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
      };
      return `${f(0)}${f(8)}${f(4)}`;
    };
    const bgHex = hslToHex(hue, sat, light);

    let ogImage = property.photos?.[0] || `${siteUrl}/logo.png`;

    // 1080x1350 Portrait Branded Detail Poster Image
    if (ogImage.includes('res.cloudinary.com') && ogImage.includes('/upload/')) {
      const tHeader = encodeURIComponent(`PropertyTick.com   -   ${purpose}   -   Verified`);
      const tTypeTitle = encodeURIComponent(`${propType}  -  ${propTitle}`);
      const tSizeCity = encodeURIComponent(`Size: ${size}   -   ${city}`);
      const tDealer = encodeURIComponent(`${roleLabel}: ${dealerName}${cleanPhone ? `   +91 ${cleanPhone}` : ''}`);
      const tFooter = encodeURIComponent('Verified & OTP-Secured Listing  -  PropertyTick.com');

      const transforms = [
        'w_1080,h_740,c_fill,g_auto',
        `c_pad,w_1080,h_1350,g_north,y_125,b_rgb:${bgHex}`,
        `l_text:Arial_36_bold:${tHeader},co_white,g_north,y_44`,
        `l_text:Arial_38_bold:${tTypeTitle},co_white,g_north_west,x_54,y_905`,
        `l_text:Arial_30_bold:${tSizeCity},co_rgb:fde68a,g_north_west,x_54,y_975`,
        `l_text:Arial_30_bold:${tDealer},co_rgb:4ade80,g_north_west,x_54,y_1065`,
        `l_text:Arial_24_bold:${tFooter},co_rgb:e2e8f0,g_south,y_42`,
        'f_jpg,q_85',
      ].join('/');

      ogImage = ogImage.replace('/upload/', `/upload/${transforms}/`);
    }

    const title = `${property.title} (${propType} • ${size} • ${city} • ${purpose})`;
    const description = `👤 ${dealerName}${cleanPhone ? ` • 📞 +91 ${cleanPhone}` : ''} • 🔒 Secure & OTP Verify Property Website • PropertyTick.com`;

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
      description: '🔒 Secure & OTP Verify Property Website • PropertyTick.com',
    };
  }
}

export default function PropertyLayout({ children }) {
  return children;
}