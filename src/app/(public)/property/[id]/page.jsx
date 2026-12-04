'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { MapPin, Phone, MessageCircle, Share2, Eye, Ruler, Calendar, Shield } from 'lucide-react';
import api from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import Loader from '@/components/ui/Loader';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      toast('Please login to view full property details & photos');
      router.replace(`/login?redirect=/property/${id}`);
      return;
    }

    const fetchProperty = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        if (data.success) {
          setProperty(data.data.property);
        }
      } catch (err) {
        toast.error('Property not found');
        router.push('/search');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProperty();
  }, [id, router]);

  // ==================== WHATSAPP SHARE FUNCTION ====================
   // ==================== WHATSAPP SHARE FUNCTION (420+ COLORS + INSTANT CARD) ====================
  const generateCardBlob = async (prop, dealer) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    // 1. 420+ Unique Gradients based on Property ID + Random
    const idNum = parseInt(String(prop._id || '').slice(-6), 16) || Math.floor(Math.random() * 420);
    const hue = ((idNum * 7) + Math.floor(Math.random() * 60)) % 360;
    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, `hsl(${hue}, 82%, 34%)`);
    grad.addColorStop(1, `hsl(${(hue + 45) % 360}, 85%, 18%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle Dot Pattern
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let x = 30; x < 1080; x += 40) {
      for (let y = 30; y < 1350; y += 40) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const roundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    // 2. Top Branding Header
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    roundRect(44, 40, 992, 104, 24);
    ctx.fill();

    // Logo Box
    ctx.fillStyle = '#f97316';
    roundRect(64, 56, 72, 72, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('\u{1F3E0}', 100, 106);

    // Brand Name
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 38px Arial';
    ctx.fillText('PropertyTick', 154, 96);
    ctx.fillStyle = '#fde68a';
    ctx.font = '600 19px Arial';
    ctx.fillText("India's Trusted Real Estate Network", 154, 122);

    // Website Pill
    ctx.fillStyle = '#ffffff';
    roundRect(755, 64, 260, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('propertytick.com', 885, 100);

    // 3. Main White Card
    ctx.fillStyle = '#ffffff';
    roundRect(44, 172, 992, 1100, 32);
    ctx.fill();

    // 4. Load & Draw First Property Photo
    const photoUrl = prop.photos?.[0];
    ctx.save();
    roundRect(44, 172, 992, 520, 32);
    ctx.clip();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(44, 172, 992, 520);

    if (photoUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = photoUrl;
        });
        const scale = Math.max(992 / img.width, 520 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, 44 + (992 - w) / 2, 172 + (520 - h) / 2, w, h);
      } catch (e) {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(44, 172, 992, 520);
      }
    }

    // Dark Bottom Overlay on Photo for Price
    const pGrad = ctx.createLinearGradient(0, 500, 0, 692);
    pGrad.addColorStop(0, 'rgba(15,23,42,0)');
    pGrad.addColorStop(1, 'rgba(15,23,42,0.92)');
    ctx.fillStyle = pGrad;
    ctx.fillRect(44, 500, 992, 192);
    ctx.restore();

    // Purpose Badge (FOR SALE / FOR RENT)
    const isRent = prop.listingPurpose === 'rent';
    ctx.fillStyle = isRent ? '#2563eb' : '#ea580c';
    roundRect(72, 200, 210, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(isRent ? 'FOR RENT' : 'FOR SALE', 177, 234);

    // Verified Badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundRect(780, 200, 228, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 22px Arial';
    ctx.fillText('\u2713 Verified', 894, 234);

    // Price Text on Photo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 50px Arial';
    const priceStr = `\u20B9${formatPrice(prop.price?.amount)}${isRent ? ' / month' : ''}`;
    ctx.fillText(priceStr, 76, 665);

    if (prop.price?.isNegotiable) {
      ctx.fillStyle = '#10b981';
      roundRect(830, 622, 175, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Negotiable', 917, 651);
    }

    // 5. Property Type Badge + Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#eff6ff';
    roundRect(76, 722, 260, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 24px Arial';
    const propTypeLabel = (prop.propertyType || 'Property').toUpperCase();
    ctx.fillText(`\u{1F3F7}\uFE0F ${propTypeLabel}`, 94, 754);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 38px Arial';
    ctx.fillText((prop.title || 'Verified Property').slice(0, 42), 76, 822);

    // 6. Size & City Boxes
    ctx.fillStyle = '#f8fafc';
    roundRect(76, 858, 450, 130, 18);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('\u{1F4D0} PROPERTY SIZE', 100, 902);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 30px Arial';
    ctx.fillText(`${prop.area?.value || 0} ${prop.area?.unit || ''}`, 100, 954);

    ctx.fillStyle = '#f8fafc';
    roundRect(554, 858, 450, 130, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('\u{1F3D9}\uFE0F CITY / LOCATION', 578, 902);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 28px Arial';
    const cityStr = [prop.location?.city, prop.location?.state].filter(Boolean).join(', ') || 'India';
    ctx.fillText(cityStr.slice(0, 24), 578, 954);

    // 7. Dealer / User / Real Estate Footer Box
    ctx.fillStyle = '#0f172a';
    roundRect(76, 1020, 928, 136, 22);
    ctx.fill();

    const roleMap = {
      broker: 'PROPERTY DEALER',
      colonizer: 'REAL ESTATE DEVELOPER',
      builder: 'REAL ESTATE BUILDER',
      owner: 'PROPERTY OWNER',
      user: 'PROPERTY OWNER',
    };
    const roleLabel = roleMap[dealer?.role] || 'PROPERTY ADVISOR';

    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(roleLabel, 106, 1066);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Arial';
    ctx.fillText(`\u{1F464} ${dealer?.fullName || 'Verified Partner'}`, 106, 1118);

    // Phone Green Button
    ctx.fillStyle = '#16a34a';
    roundRect(650, 1048, 326, 78, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`\u{1F4F1} +91 ${dealer?.phone || ''}`, 813, 1097);

    // Bottom Note inside card
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Click link in message to view all photos & full details on PropertyTick', 540, 1222);

    // Bottom Outside Text
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('Verified & OTP-Secured Listing \u2022 PropertyTick.com', 540, 1316);

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  };

  const handleWhatsAppShare = async () => {
    if (!property) return;

    const owner = property.listedBy || property.owner;
    const dealerName = owner?.fullName || 'Verified Partner';
    const dealerPhone = owner?.phone || '';
    const propertyUrl = `https://propertytick.com/property/${property._id}`;
    const cityText = [property.location?.city, property.location?.state].filter(Boolean).join(', ');

    // ✅ Unicode Emojis (Notepad++ ANSI encoding mein bhi kabhi kharab nahi honge)
    const E = {
      house: '\u{1F3E0}',
      tag: '\u{1F3F7}\uFE0F',
      ruler: '\u{1F4D0}',
      city: '\u{1F3D9}\uFE0F',
      money: '\u{1F4B0}',
      user: '\u{1F464}',
      phone: '\u{1F4F1}',
      point: '\u{1F449}',
    };

    const shareText = [
      `${E.house} *PropertyTick.com*`,
      ``,
      `*${property.title}*`,
      `${E.tag} Type: *${property.propertyType?.toUpperCase()}* (${property.listingPurpose === 'rent' ? 'For Rent' : 'For Sale'})`,
      `${E.ruler} Size: *${property.area?.value} ${property.area?.unit}*`,
      `${E.city} City: *${cityText}*`,
      `${E.money} Price: *Rs ${formatPrice(property.price?.amount)}${property.listingPurpose === 'rent' ? '/month' : ''}*`,
      ``,
      `${E.user} *${dealerName}*`,
      `${E.phone} Mobile: +91 ${dealerPhone}`,
      ``,
      `${E.point} *Click link to view all photos & full details:*`,
      `${propertyUrl}`,
    ].join('\n');

    try {
      toast.loading('Creating Property Card...', { id: 'card' });
      const blob = await generateCardBlob(property, owner);

      if (blob) {
        const file = new File([blob], `PropertyTick-${property._id}.png`, { type: 'image/png' });

        // 1. Mobile par seedha Photo Card + Text WhatsApp mein share hoga
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          toast.dismiss('card');
          await navigator.share({
            files: [file],
            title: property.title,
            text: shareText,
          });
          return;
        }

        // 2. Desktop par Photo Card Clipboard par COPY hoga (taaki WhatsApp Web mein bas Ctrl+V dabate hi photo paste ho jaye) + Download bhi hoga
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          toast.success('Card copied! WhatsApp mein Ctrl+V dabakar photo paste karein', { id: 'card', duration: 6000 });
        } catch {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `PropertyTick-${property.title.replace(/\s+/g, '-')}.png`;
          a.click();
          URL.revokeObjectURL(url);
          toast.success('Card downloaded! WhatsApp mein photo attach karein', { id: 'card', duration: 6000 });
        }
      } else {
        toast.dismiss('card');
      }
    } catch (err) {
      toast.dismiss('card');
      console.error('Card error:', err);
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  if (loading) return <Loader fullScreen />;
  if (!property) return null;

  const owner = property.listedBy || property.owner;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left — Images + Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card overflow-hidden">
              <div className="relative aspect-video bg-gray-100">
                {property.photos?.[activeImage] ? (
                  <img
                    src={property.photos[activeImage]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No photos available
                  </div>
                )}

                {property.promotion?.isPaid && (
                  <span className="absolute top-4 left-4 badge bg-amber-500 text-white">
                    ⭐ Featured
                  </span>
                )}
              </div>

              {property.photos?.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {property.photos.map((photo, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 ${
                        activeImage === i ? 'ring-2 ring-primary-700' : 'opacity-70'
                      }`}
                    >
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {property.location?.landmark}, {property.location?.city}, {property.location?.pincode}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-extrabold text-primary-700">
                    ₹{formatPrice(property.price?.amount)}
                  </p>
                  {property.price?.isNegotiable && (
                    <p className="text-xs text-green-600 font-semibold">Negotiable</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-gray-100">
                <div>
                  <p className="text-xs text-gray-500">Area</p>
                  <p className="font-bold text-gray-900 flex items-center gap-1">
                    <Ruler className="w-4 h-4 text-primary-700" />
                    {property.area?.value} {property.area?.unit}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Type</p>
                  <p className="font-bold text-gray-900 capitalize">{property.propertyType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="font-bold text-gray-900 capitalize">{property.status}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Views</p>
                  <p className="font-bold text-gray-900 flex items-center gap-1">
                    <Eye className="w-4 h-4" /> {property.views || 0}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 whitespace-pre-line">
                  {property.description || 'No description provided'}
                </p>
              </div>

              {property.khasraNumber && (
                <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm">
                    <Shield className="w-4 h-4 inline text-blue-700 mr-1" />
                    <span className="font-semibold">Khasra Number:</span> {property.khasraNumber}
                  </p>
                </div>
              )}

              {property.exchangeAvailable && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800 font-semibold">
                    🔄 Exchange / Barter available
                  </p>
                  {property.exchangeWanted && (
                    <p className="text-sm text-green-700 mt-1">{property.exchangeWanted}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right — Contact Card */}
          <div className="space-y-4">
            <div className="card p-6 sticky top-24">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-primary-700 text-white flex items-center justify-center text-xl font-bold">
                  {owner?.fullName?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{owner?.fullName}</p>
                  <p className="text-sm text-gray-500 capitalize">{owner?.role}</p>
                  {owner?.rating?.average > 0 && (
                    <p className="text-xs text-amber-600 font-semibold">
                      ⭐ {owner.rating.average.toFixed(1)} ({owner.rating.count} reviews)
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {/* Call Now */}
                <a
                  href={`tel:${owner?.phone}`}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" /> Call Now
                </a>

                {/* Share on WhatsApp */}
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="btn-secondary w-full flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" /> Share on WhatsApp
                </button>

                {/* Share Link */}
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title: property.title, url: window.location.href });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success('Link copied!');
                    }
                  }}
                  className="btn-outline w-full flex items-center justify-center gap-2"
                >
                  <Share2 className="w-5 h-5" /> Share Link
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                <p className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Listed on: {formatDate(property.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}