export async function generateMetadata({ params }) {
  const { id } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://propertytick-backend.onrender.com/api/v1';

  try {
    const res = await fetch(`${apiUrl}/properties/${id}`, { cache: 'no-store' });
    const json = await res.json();
    const property = json?.data?.property;

    if (!property) {
      return { title: 'PropertyTick | Verified Property' };
    }

    let photo = property.photos?.[0] || 'https://propertytick.com/logo.png';
    // Cloudinary URL ko WhatsApp OG preview ke liye optimize karein (JPEG + 1200px)
    if (photo.includes('res.cloudinary.com') && photo.includes('/upload/')) {
      photo = photo.replace('/upload/', '/upload/f_jpg,q_85,w_1200,h_630,c_fill/');
    }

    const owner = property.listedBy || property.owner;
    const city = [property.location?.city, property.location?.state].filter(Boolean).join(', ');
    const propType = (property.propertyType || 'Property').toUpperCase();
    const purpose = property.listingPurpose === 'rent' ? 'For Rent' : 'For Sale';
    const title = `${property.title} (${propType} - ${purpose}) | PropertyTick.com`;
    const description = `📐 Size: ${property.area?.value || ''} ${property.area?.unit || ''} | 🏙️ ${city} | 👤 ${owner?.fullName || 'Verified Partner'} (+91 ${owner?.phone || ''}) — Click to view all photos & details.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `https://propertytick.com/property/${id}`,
        siteName: 'PropertyTick.com',
        images: [
          {
            url: photo,
            secureUrl: photo,
            width: 1200,
            height: 630,
            type: 'image/jpeg',
            alt: property.title,
          },
        ],
        type: 'article',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [photo],
      },
    };
  } catch {
    return { title: 'PropertyTick | Verified Property' };
  }
}

export default function PropertyLayout({ children }) {
  return children;
}