'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  PlusCircle,
  Eye,
  TrendingUp,
  Star,
  Wallet,
  FileText,
  Building2,
  User,
  Trash2,
  Pencil,
  Gift,
  ArrowRight,
  Home,
  Zap,
} from 'lucide-react';
import api from '@/lib/api';
import useAuthStore from '@/store/authStore';
import Loader from '@/components/ui/Loader';
import { formatPrice } from '@/lib/utils';
import MyAdvertisements from '@/components/MyAdvertisements';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [properties, setProperties] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const isColonizer = user?.role === 'colonizer';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const projectEndpoint = isColonizer ? '/projects/my' : '/properties/my?limit=6';
        const { data: projectData } = await api.get(projectEndpoint);

        // Active properties ko hi "My Properties" mein rakhein (sold wali hata dein)
        if (projectData.success) {
          const list = isColonizer ? projectData.data.projects : projectData.data;
          setProperties((list || []).filter((item) => item.status !== 'sold'));
        }

        // Seller, Buyer, Broker/Dealer, Colonizer ya Admin — sabke liye Deals fetch karein
        const dealsEndpoint = user?.role === 'admin' ? '/deals/admin/all' : '/deals/my';
        const { data: dealsRes } = await api.get(dealsEndpoint);
        if (dealsRes?.success) {
          setDeals(dealsRes.data || []);
        }

        if (isColonizer) {
          const { data: adData } = await api.get('/advertisements/my-ads');
          console.log('My Ads:', adData.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isColonizer, user?.role]);

  const handleDelete = async (propertyId, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm('Are you sure you want to delete this property?')) return;

    setDeletingId(propertyId);
    try {
      const deleteEndpoint = isColonizer
        ? `/projects/${propertyId}`
        : `/properties/${propertyId}`;

      const { data } = await api.delete(deleteEndpoint);
      if (data.success) {
        setProperties((prev) => prev.filter((p) => p._id !== propertyId));
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader />;

  const totalRentPoints =
    (user?.rentPoints?.freeBalance || 0) + (user?.rentPoints?.paidBalance || 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Welcome, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-600 mt-1">
            Here&apos;s your {user?.role === 'colonizer' ? 'Real Estate' : user?.role} dashboard
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="card p-5">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 mb-3">
              <Eye className="w-6 h-6" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{properties.length}</p>
            <p className="text-sm text-gray-600">My Listings</p>
          </div>

          <div className="card p-5">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 mb-3">
              <Star className="w-6 h-6" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">
              {user?.rating?.average?.toFixed(1) || '0.0'}
            </p>
            <p className="text-sm text-gray-600">Average Rating</p>
          </div>

          {(user?.role === 'broker' || user?.role === 'advocate') && (
            <Link href="/wallet" className="card p-5 hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-700 mb-3">
                <Wallet className="w-6 h-6" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900">Wallet</p>
              <p className="text-sm text-gray-600">View Points</p>
            </Link>
          )}

          <div className="card p-5">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 mb-3">
              <TrendingUp className="w-6 h-6" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">
              {user?.rating?.starRank || 0}
            </p>
            <p className="text-sm text-gray-600">Star Rank</p>
          </div>
        </div>

        {/* POINTS CARD */}
        {user?.role === 'rent' && (
          <Link
            href="/rent/points"
            className="block bg-gradient-to-br from-teal-500 via-teal-600 to-cyan-600 rounded-2xl p-6 mb-8 text-white hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Home className="w-7 h-7" />
                  <h3 className="text-2xl font-extrabold">Rent Points</h3>
                </div>
                <p className="text-sm text-white/90">
                  Balance: <strong>{totalRentPoints} points</strong>
                </p>
                <p className="text-xs text-white/70 mt-1">
                  First 3 rent properties are free, then use points
                </p>
              </div>
              <ArrowRight className="w-10 h-10 flex-shrink-0" />
            </div>
          </Link>
        )}

        {(user?.role === 'broker' || user?.role === 'advocate' || user?.role === 'colonizer') && (
          <Link
            href="/wallet"
            className="block bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-2xl p-6 mb-8 text-white hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="w-7 h-7" />
                  <h3 className="text-2xl font-extrabold">
                    {user?.role === 'broker' && 'Broker Points'}
                    {user?.role === 'advocate' && 'Advocate Points'}
                    {user?.role === 'colonizer' && 'Real Estate Points'}
                  </h3>
                </div>
                <p className="text-sm text-white/90">
                  Check your wallet for {user?.role === 'colonizer' ? 'Real Estate' : user?.role} listing points
                </p>
                <p className="text-xs text-white/70 mt-1">
                  {user?.role === 'colonizer'
                    ? 'Points are used for project listings'
                    : 'Points are used for listings (property or rent)'}
                </p>
              </div>
              <ArrowRight className="w-10 h-10 flex-shrink-0" />
            </div>
          </Link>
        )}

        {/* REFER & EARN CARD */}
        {user?.role === 'rent' && (
          <Link
            href="/dashboard/referral"
            className="block bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 rounded-2xl p-6 mb-8 text-white hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Gift className="w-7 h-7" />
                  <h3 className="text-2xl font-extrabold">Refer &amp; Earn (Rent)</h3>
                </div>
                <p className="text-sm text-white/90">
                  Earn 1 Rent Point for every 2 successful referrals!
                </p>
                <p className="text-xs text-white/70 mt-1">
                  Share your referral link and earn Rent Points
                </p>
              </div>
              <ArrowRight className="w-10 h-10 flex-shrink-0" />
            </div>
          </Link>
        )}

        {(user?.role === 'broker' || user?.role === 'advocate' || user?.role === 'colonizer') && (
          <Link
            href="/dashboard/referral"
            className="block bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 rounded-2xl p-6 mb-8 text-white hover:shadow-2xl transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Gift className="w-7 h-7" />
                  <h3 className="text-2xl font-extrabold">
                    {user?.role === 'broker' && 'Refer & Earn (Broker)'}
                    {user?.role === 'advocate' && 'Refer & Earn (Advocate)'}
                    {user?.role === 'colonizer' && 'Refer & Earn (Real Estate)'}
                  </h3>
                </div>
                <p className="text-sm text-white/90">
                  {user?.role === 'broker' && 'Earn 1 Broker Point for every 6 successful referrals!'}
                  {user?.role === 'advocate' && 'Earn 1 Advocate Point for every 2 successful referrals!'}
                  {user?.role === 'colonizer' && 'Earn ₹100 for every successful referral!'}
                </p>
                <p className="text-xs text-white/70 mt-1">
                  Share your referral link and earn {user?.role === 'colonizer' ? 'Real Estate' : user?.role} rewards
                </p>
              </div>
              <ArrowRight className="w-10 h-10 flex-shrink-0" />
            </div>
          </Link>
        )}

        <div className="card p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-3">
            {isColonizer ? (
              <Link href="/project/new" className="btn-primary flex items-center justify-center gap-2">
                <Building2 className="w-5 h-5" /> New Project
              </Link>
            ) : (
              <Link href="/property/new" className="btn-primary flex items-center justify-center gap-2">
                <PlusCircle className="w-5 h-5" /> New Property
              </Link>
            )}
            <Link href="/search" className="btn-outline flex items-center justify-center gap-2">
              <Eye className="w-5 h-5" /> Browse
            </Link>
            <Link href="/wallet" className="btn-outline flex items-center justify-center gap-2">
              <Wallet className="w-5 h-5" /> Wallet
            </Link>
            <Link
              href="/dashboard/profile"
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg transition-all"
            >
              <User className="w-5 h-5" /> Edit Profile
            </Link>
            <Link
              href={`/profile/${user?.profileSlug}`}
              className="btn-outline flex items-center justify-center gap-2"
            >
              <FileText className="w-5 h-5" /> Visiting Card
            </Link>
            {user?.role === 'colonizer' && (
              <Link
                href="/advertise/upcoming-project"
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg transition-all hover:scale-105"
              >
                <Zap className="w-5 h-5" /> Upcoming Project Ad
              </Link>
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-xl mb-6">
          <h3 className="font-bold mb-1">Target Pincodes for Ads</h3>
          <p className="text-sm">
            Your registered pincode <strong>{user?.pincode || 'Set your pincode'}</strong> is automatically added.
            You can add up to 10 extra pincodes for your ad, making it visible in a total of 11 pincodes.
          </p>
        </div>

        <MyAdvertisements />

        {/* MY PROPERTIES CARD */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              {isColonizer ? 'My Projects' : 'My Properties'}
            </h2>
            <Link
              href={isColonizer ? '/project/new' : '/property/new'}
              className="text-primary-700 text-sm font-semibold hover:underline"
            >
              {isColonizer ? '+ Add Project' : '+ Add New'}
            </Link>
          </div>

          {properties.length === 0 ? (
            <div className="text-center py-10">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">
                {isColonizer ? 'No projects listed yet' : 'No properties listed yet'}
              </p>
              <Link
                href={isColonizer ? '/project/new' : '/property/new'}
                className="btn-primary"
              >
                {isColonizer ? 'Add Your First Project' : 'Add Your First Property'}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {properties.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all"
                >
                  <Link
                    href={isColonizer ? `/project/${p._id}` : `/property/${p._id}`}
                    className="flex items-center gap-4 flex-1 min-w-0"
                  >
                    <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      {p.photos?.[0] && (
                        <img src={p.photos[0]} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{p.title}</p>
                      <p className="text-sm text-gray-500">{p.location?.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary-700">
                        {isColonizer
                          ? p.priceRange || 'Price not set'
                          : p.price?.amount
                          ? `₹${formatPrice(p.price.amount)}`
                          : 'Price not set'}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{p.status}</p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                    <Link
                      href={`/advertise?type=${isColonizer ? 'project' : 'property'}&id=${p._id}`}
                      className="p-2 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition-all text-sm font-semibold flex items-center gap-1"
                      title="Publish Advertisement"
                    >
                      <Zap className="w-4 h-4" /> Ad
                    </Link>

                    <Link
                      href={`/deals/verify?propertyId=${p._id}&listedPrice=${p.price?.amount || ''}`}
                      className="p-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-all text-sm font-semibold flex items-center gap-1"
                      title="Verify Deal (Sale / Rent)"
                    >
                      <FileText className="w-4 h-4" /> Verify
                    </Link>

                    <Link
                      href={isColonizer ? `/project/${p._id}/edit` : `/property/${p._id}/edit`}
                      className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>

                    <button
                      onClick={(e) => handleDelete(p._id, e)}
                      disabled={deletingId === p._id}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all disabled:opacity-50"
                      title="Delete"
                    >
                      {deletingId === p._id ? (
                        <span className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin inline-block"></span>
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>

                    {isColonizer && (
                      <button
                        onClick={async () => {
                          try {
                            await api.post('/advertisements/mark-pending', { projectId: p._id });
                            toast.success('Project marked as pending!');
                            window.location.reload();
                          } catch (err) {
                            toast.error('Failed to mark pending');
                          }
                        }}
                        className="p-2 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100 transition-all text-sm font-semibold"
                        title="Mark as Pending"
                      >
                        Mark Pending
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Read-Only Verified / Finalized Deals Section */}
        <div className="card p-6 mt-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {user?.role === 'admin'
                  ? 'All Verified Deals (Admin)'
                  : 'My Verified & Finalized Deals'}
              </h2>
              <p className="text-xs text-gray-500">
                Read-only records: Photos and documents cannot be edited or deleted. Download is available for future reference.
              </p>
            </div>
          </div>

          {deals.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No deals found yet.</p>
          ) : (
            <div className="space-y-4">
              {deals.map((deal) => (
                <div key={deal._id} className="border rounded-xl p-4 bg-gray-50">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <p className="font-bold text-gray-900">
                        {deal.property?.title || 'Property Deal'}
                      </p>
                      <p className="text-xs text-gray-600">
                        Seller: {deal.seller?.name} ({deal.seller?.mobile}) | Buyer: {deal.buyer?.name} ({deal.buyer?.mobile})
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-700">
                        ₹{Number(deal.totalAmount || 0).toLocaleString('en-IN')}
                      </p>
                      <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded bg-green-100 text-green-800 capitalize">
                        {deal.status?.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Photos (Download Only) */}
                  {(deal.seller?.photo || deal.buyer?.photo || deal.brokerPhoto) && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">
                        Live Verification Photos
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {deal.seller?.photo && (
                          <a
                            href={deal.seller.photo}
                            download="seller-photo.jpg"
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs px-3 py-1.5 rounded-lg bg-white border font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            Download Seller Photo
                          </a>
                        )}
                        {deal.buyer?.photo && (
                          <a
                            href={deal.buyer.photo}
                            download="buyer-photo.jpg"
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs px-3 py-1.5 rounded-lg bg-white border font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            Download Buyer Photo
                          </a>
                        )}
                        {deal.brokerPhoto && (
                          <a
                            href={deal.brokerPhoto}
                            download="broker-photo.jpg"
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs px-3 py-1.5 rounded-lg bg-white border font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            Download Dealer Photo
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Agreement & Registry Documents (Download Only) */}
                  <div className="flex flex-wrap gap-2">
                    {(deal.agreementFiles || []).map((fileUrl, idx) => (
                      <a
                        key={`agr-${idx}`}
                        href={fileUrl}
                        download={`agreement-${idx + 1}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                      >
                        Download Agreement #{idx + 1}
                      </a>
                    ))}
                    {(deal.registryFiles || []).map((fileUrl, idx) => (
                      <a
                        key={`reg-${idx}`}
                        href={fileUrl}
                        download={`registry-${idx + 1}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700"
                      >
                        Download Registry #{idx + 1}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}