import { useEffect, useState } from 'react';
import { Upload, Bookmark, Eye, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Upload as UploadType, Category } from '../lib/types';

type UploadWithCategory = UploadType & { categories: Category };

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [myUploads, setMyUploads] = useState<UploadWithCategory[]>([]);
  const [savedResources, setSavedResources] = useState<UploadWithCategory[]>([]);
  const [recentViews, setRecentViews] = useState<UploadWithCategory[]>([]);
  const [stats, setStats] = useState({
    totalUploads: 0,
    totalViews: 0,
    totalDownloads: 0,
  });

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    const { data: uploadsData } = await supabase
      .from('uploads')
      .select('*, categories(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (uploadsData) {
      setMyUploads(uploadsData as UploadWithCategory[]);

      const totalViews = uploadsData.reduce((sum, upload) => sum + upload.views_count, 0);
      const totalDownloads = uploadsData.reduce((sum, upload) => sum + upload.downloads_count, 0);

      setStats({
        totalUploads: uploadsData.length,
        totalViews,
        totalDownloads,
      });
    }

    const { data: savedData } = await supabase
      .from('saved_resources')
      .select('upload_id')
      .eq('user_id', user.id);

    if (savedData) {
      const uploadIds = savedData.map(item => item.upload_id);

      const { data: savedUploadsData } = await supabase
        .from('uploads')
        .select('*, categories(*)')
        .in('id', uploadIds)
        .order('created_at', { ascending: false })
        .limit(6);

      if (savedUploadsData) {
        setSavedResources(savedUploadsData as UploadWithCategory[]);
      }
    }

    const { data: viewsData } = await supabase
      .from('resource_views')
      .select('upload_id')
      .eq('user_id', user.id)
      .order('viewed_at', { ascending: false })
      .limit(6);

    if (viewsData) {
      const viewedUploadIds = viewsData.map(item => item.upload_id);

      if (viewedUploadIds.length > 0) {
        const { data: viewedUploadsData } = await supabase
          .from('uploads')
          .select('*, categories(*)')
          .in('id', viewedUploadIds);

        if (viewedUploadsData) {
          setRecentViews(viewedUploadsData as UploadWithCategory[]);
        }
      }
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <p className="text-gray-600 dark:text-gray-400">Please login to view your dashboard</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back, {profile?.full_name}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Here's your learning activity overview
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Upload className="w-8 h-8" />
              <span className="text-3xl font-bold">{stats.totalUploads}</span>
            </div>
            <h3 className="text-lg font-semibold">Total Uploads</h3>
            <p className="text-blue-100 text-sm">Resources you've shared</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Eye className="w-8 h-8" />
              <span className="text-3xl font-bold">{stats.totalViews}</span>
            </div>
            <h3 className="text-lg font-semibold">Total Views</h3>
            <p className="text-purple-100 text-sm">People reached</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="w-8 h-8" />
              <span className="text-3xl font-bold">{stats.totalDownloads}</span>
            </div>
            <h3 className="text-lg font-semibold">Downloads</h3>
            <p className="text-green-100 text-sm">Total downloads</p>
          </div>
        </div>

        <div className="space-y-12">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              My Uploads
            </h2>
            {myUploads.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-200 dark:border-gray-700">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  You haven't uploaded any resources yet
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myUploads.map((upload) => (
                  <div
                    key={upload.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="px-2 py-1 text-xs font-semibold rounded-full"
                        style={{
                          backgroundColor: `${upload.categories.color}20`,
                          color: upload.categories.color,
                        }}
                      >
                        {upload.categories.name}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {upload.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {upload.views_count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Saved Resources
            </h2>
            {savedResources.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-200 dark:border-gray-700">
                <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  You haven't saved any resources yet
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedResources.map((upload) => (
                  <div
                    key={upload.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="px-2 py-1 text-xs font-semibold rounded-full"
                        style={{
                          backgroundColor: `${upload.categories.color}20`,
                          color: upload.categories.color,
                        }}
                      >
                        {upload.categories.name}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {upload.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {upload.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Recently Viewed
            </h2>
            {recentViews.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center border border-gray-200 dark:border-gray-700">
                <Eye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  No recent activity
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentViews.map((upload) => (
                  <div
                    key={upload.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="px-2 py-1 text-xs font-semibold rounded-full"
                        style={{
                          backgroundColor: `${upload.categories.color}20`,
                          color: upload.categories.color,
                        }}
                      >
                        {upload.categories.name}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {upload.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {upload.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
