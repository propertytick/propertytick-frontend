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
        description: 'Secure & OTP Verified Property Website • PropertyTick.com',
      };
    }

    const owner = property.listedBy || property.owner || {};
    const safeText = (str, fallback = '') =>
      String(str || fallback)
        .replace(/[^a-zA-Z0-9 .\-+]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || fallback;

    const dealerName = safeText(owner.fullName, 'Verified Partner').slice(0, 22);
    const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
    const city = safeText([property.location?.city, property.location?.state].filter(Boolean).join(' - '), 'India').slice(0, 24);
    const size = safeText(`${property.area?.value || 0} ${property.area?.unit || ''}`, 'Verified Size').slice(0, 20);
    const propTitle = safeText(property.title, 'Verified Property').slice(0, 28);
    const purpose = property.listingPurpose === 'rent' ? 'FOR RENT' : 'FOR SALE';
    const propType = safeText(property.propertyType, 'PROPERTY').toUpperCase().slice(0, 16);

    const roleMap = {
      broker: 'PROPERTY DEALER',
      colonizer: 'REAL ESTATE DEVELOPER',
      builder: 'REAL ESTATE BUILDER',
      owner: 'PROPERTY OWNER',
      buyer: 'PROPERTY OWNER',
      advocate: 'LEGAL ADVISOR',
      typist: 'DOCUMENT WRITER',
      stamp_vendor: 'STAMP VENDOR',
      rent: 'PROPERTY OWNER',
    };
    const roleLabel = roleMap[owner.role] || 'VERIFIED PARTNER';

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

    // 1200x630 Full-Width WhatsApp News Card (Left: Property Photo, Right: Branded Details)
    if (ogImage.includes('res.cloudinary.com') && ogImage.includes('/upload/')) {
      const tBrand = encodeURIComponent('PropertyTick.com');
      const tBadge = encodeURIComponent(`${purpose}  -  VERIFIED`);
      const tTitle = encodeURIComponent(`${propType}: ${propTitle}`);
      const tSize = encodeURIComponent(`Size: ${size}`);
      const tCity = encodeURIComponent(`Location: ${city}`);
      const tRole = encodeURIComponent(roleLabel);
      const tDealer = encodeURIComponent(`${dealerName}${cleanPhone ? `  (+91 ${cleanPhone})` : ''}`);
      const tFooter = encodeURIComponent('OTP-Secured Property Website');

      const transforms = [
        // Left half: Property photo (560x630)
        'w_560,h_630,c_fill,g_auto',
        // Extend to 1200x630 with 420+ dynamic dark color on right half
        `c_pad,w_1200,h_630,g_west,b_rgb:${bgHex}`,
        // Right half details (x = 595)
        `l_text:Arial_32_bold:${tBrand},co_white,g_north_west,x_595,y_38`,
        `l_text:Arial_22_bold:${tBadge},co_rgb:fde68a,g_north_west,x_595,y_82`,
        `l_text:Arial_28_bold:${tTitle},co_white,g_north_west,x_595,y_155`,
        `l_text:Arial_24_bold:${tSize},co_rgb:93c5fd,g_north_west,x_595,y_220`,
        `l_text:Arial_24_bold:${tCity},co_rgb:93c5fd,g_north_west,x_595,y_265`,
        `l_text:Arial_20_bold:${tRole},co_rgb:fb923c,g_north_west,x_595,y_355`,
        `l_text:Arial_26_bold:${tDealer},co_rgb:4ade80,g_north_west,x_595,y_390`,
        `l_text:Arial_20_bold:${tFooter},co_rgb:e2e8f0,g_south_west,x_595,y_38`,
        'f_jpg,q_85',
      ].join('/');

      ogImage = ogImage.replace('/upload/', `/upload/${transforms}/`);
    }

    const title = `${property.title} | PropertyTick.com`;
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
            width: 1200,
            height: 630,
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