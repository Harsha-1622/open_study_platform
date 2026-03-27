import { useEffect, useState } from 'react';
import { BookOpen, FileText, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Category } from '../lib/types';

interface CategoriesPageProps {
  onNavigate: (page: string, categoryId?: string) => void;
}

export function CategoriesPage({ onNavigate }: CategoriesPageProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploadCounts, setUploadCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('created_at');

    if (data) {
      setCategories(data);

      const counts: Record<string, number> = {};
      for (const category of data) {
        const { count } = await supabase
          .from('uploads')
          .select('*', { count: 'exact', head: true })
          .eq('category_id', category.id);

        counts[category.id] = count || 0;
      }
      setUploadCounts(counts);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Explore Categories
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Choose from a wide range of subjects and exams to find the perfect study materials
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onNavigate('resources', category.id)}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl p-8 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-2xl overflow-hidden"
            >
              <div
                className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity"
                style={{ backgroundColor: category.color }}
              ></div>

              <div className="relative">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${category.color}20` }}
                >
                  <BookOpen className="w-8 h-8" style={{ color: category.color }} />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  {category.name}
                </h3>

                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {category.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <FileText className="w-4 h-4" />
                    <span>{uploadCounts[category.id] || 0} resources</span>
                  </div>

                  <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold group-hover:gap-2 transition-all">
                    Explore
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
