export async function generateMetadata({ params }) {
  const { id } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://propertytick-backend.onrender.com/api/v1';

  try {
    const res = await fetch(`${apiUrl}/properties/${id}`, { next: { revalidate: 60 } });
    const json = await res.json();
    const property = json?.data?.property;

    if (!property) {
      return { title: 'PropertyTick | Verified Property' };
    }

    const photo = property.photos?.[0] || 'https://propertytick.com/logo.png';
    const city = [property.location?.city, property.location?.state].filter(Boolean).join(', ');
    const description = `${property.propertyType?.toUpperCase()} • ${property.area?.value} ${property.area?.unit} • ${city} • PropertyTick.com`;

    return {
      title: `${property.title} | PropertyTick.com`,
      description,
      openGraph: {
        title: `${property.title} - PropertyTick.com`,
        description,
        url: `https://propertytick.com/property/${id}`,
        siteName: 'PropertyTick',
        images: [
          {
            url: photo,
            width: 1200,
            height: 630,
            alt: property.title,
          },
        ],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: property.title,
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