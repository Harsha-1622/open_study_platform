import { useEffect, useState } from 'react';
import { Download, Eye, Bookmark, BookmarkCheck, Filter, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Upload, Category, Profile } from '../lib/types';

interface ResourcesPageProps {
  categoryId?: string;
}

type UploadWithDetails = Upload & {
  profiles: Profile;
  categories: Category;
};

export function ResourcesPage({ categoryId }: ResourcesPageProps) {
  const { user } = useAuth();
  const [uploads, setUploads] = useState<UploadWithDetails[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(categoryId || '');
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');
  const [savedResourceIds, setSavedResourceIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadUploads();
    if (user) {
      loadSavedResources();
    }
  }, [selectedCategory, sortBy, user]);

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (data) setCategories(data);
  };

  const loadUploads = async () => {
    setLoading(true);

    let query = supabase
      .from('uploads')
      .select('*, profiles(*), categories(*)');

    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory);
    }

    if (sortBy === 'recent') {
      query = query.order('created_at', { ascending: false });
    } else {
      query = query.order('views_count', { ascending: false });
    }

    const { data } = await query;

    if (data) {
      setUploads(data as UploadWithDetails[]);
    }
    setLoading(false);
  };

  const loadSavedResources = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('saved_resources')
      .select('upload_id')
      .eq('user_id', user.id);

    if (data) {
      setSavedResourceIds(new Set(data.map(item => item.upload_id)));
    }
  };

  const toggleSaveResource = async (uploadId: string) => {
    if (!user) return;

    const isSaved = savedResourceIds.has(uploadId);

    if (isSaved) {
      await supabase
        .from('saved_resources')
        .delete()
        .eq('user_id', user.id)
        .eq('upload_id', uploadId);

      setSavedResourceIds(prev => {
        const next = new Set(prev);
        next.delete(uploadId);
        return next;
      });
    } else {
      await supabase
        .from('saved_resources')
        .insert({
          user_id: user.id,
          upload_id: uploadId,
        });

      setSavedResourceIds(prev => new Set(prev).add(uploadId));
    }
  };

  const handleView = async (upload: UploadWithDetails) => {
    if (user) {
      await supabase
        .from('resource_views')
        .insert({
          user_id: user.id,
          upload_id: upload.id,
        });

      await supabase
        .from('uploads')
        .update({ views_count: upload.views_count + 1 })
        .eq('id', upload.id);
    }

    window.open(upload.file_url, '_blank');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('video')) return '🎥';
    return '📎';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Study Resources
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Explore thousands of study materials shared by the community
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex items-center gap-2 flex-1">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular')}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="recent">Most Recent</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading resources...</p>
          </div>
        ) : uploads.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No resources found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try selecting a different category or be the first to upload!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {uploads.map((upload) => (
              <div
                key={upload.id}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{getFileIcon(upload.file_type)}</span>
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
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {upload.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4">
                      {upload.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {upload.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    <span>{upload.views_count}</span>
                  </div>
                  <span>{formatFileSize(upload.file_size)}</span>
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 flex-1">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold text-xs">
                      {upload.profiles.full_name[0]}
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {upload.profiles.full_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {user && (
                      <button
                        onClick={() => toggleSaveResource(upload.id)}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        {savedResourceIds.has(upload.id) ? (
                          <BookmarkCheck className="w-5 h-5 text-blue-600" />
                        ) : (
                          <Bookmark className="w-5 h-5 text-gray-500" />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => handleView(upload)}
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center gap-2 text-sm font-semibold"
                    >
                      <Download className="w-4 h-4" />
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
