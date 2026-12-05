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
    const cleanStr = (str, fallback = '') =>
      String(str || fallback)
        .replace(/[^a-zA-Z0-9 .\-+|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || fallback;

    const dealerName = cleanStr(owner.fullName, 'Verified Partner').slice(0, 26);
    const cleanPhone = String(owner.phone || '').replace(/\D/g, '').slice(-10);
    const city = cleanStr([property.location?.city, property.location?.state].filter(Boolean).join(' - '), 'India').slice(0, 28);
    const size = cleanStr(`${property.area?.value || 0} ${property.area?.unit || ''}`, 'Verified Size').slice(0, 22);
    const propTitle = cleanStr(property.title, 'Verified Property').slice(0, 34);
    const purpose = property.listingPurpose === 'rent' ? 'FOR RENT' : 'FOR SALE';
    const propType = cleanStr(property.propertyType, 'PROPERTY').toUpperCase().slice(0, 18);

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

    // 420+ Dynamic Dark Rich Background Colors (Different on every request / property)
    const idSeed = parseInt(String(id).slice(-6), 16) || 0;
    const randomSeed = Math.floor(Math.random() * 420);
    const hue = (idSeed + randomSeed) % 360;
    const sat = 65 + (randomSeed % 25); // 65% - 89%
    const light = 16 + (randomSeed % 10); // 16% - 25% (Rich dark tone so white/gold text pops)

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

    // Build 1080x1350 Portrait Branded Poster Card via Cloudinary (Loads in 0.2s)
    if (ogImage.includes('res.cloudinary.com') && ogImage.includes('/upload/')) {
      const tBrand = encodeURIComponent('PropertyTick.com');
      const tTag = encodeURIComponent(`${purpose}  |  VERIFIED LISTING`);
      const tTitle = encodeURIComponent(`${propType}: ${propTitle}`);
      const tMeta = encodeURIComponent(`Size: ${size}   |   City: ${city}`);
      const tDealer = encodeURIComponent(`${roleLabel}: ${dealerName}${cleanPhone ? `  |  +91 ${cleanPhone}` : ''}`);
      const tFooter = encodeURIComponent('Verified & OTP-Secured Listing  •  PropertyTick.com');

      const transforms = [
        // 1. Property Photo cropped nicely for top half (1080x760)
        'w_1080,h_760,c_fill,g_auto',
        // 2. Extend canvas to 1080x1350 Portrait with 420+ Dynamic Rich Background Color
        `c_pad,w_1080,h_1350,g_north,y_130,b_rgb:${bgHex}`,
        // 3. Top Header Branding
        `l_text:Arial_44_bold:${tBrand},co_white,g_north_west,x_48,y_38`,
        `l_text:Arial_24_bold:${tTag},co_rgb:fde68a,g_north_east,x_48,y_52`,
        // 4. Card Info Section below photo
        `l_text:Arial_38_bold:${tTitle},co_white,g_north_west,x_48,y_925`,
        `l_text:Arial_30_bold:${tMeta},co_rgb:93c5fd,g_north_west,x_48,y_995`,
        // 5. Dealer & Phone Highlight Bar
        `l_text:Arial_30_bold:${tDealer},co_rgb:4ade80,g_north_west,x_48,y_1085`,
        // 6. Bottom Verified Strip
        `l_text:Arial_24_bold:${tFooter},co_rgb:e2e8f0,g_south,y_42`,
        'f_jpg,q_85',
      ].join('/');

      ogImage = ogImage.replace('/upload/', `/upload/${transforms}/`);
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