import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FolderTree,
  Plus,
  Pencil,
  Trash2,
  Search,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/features/catalog/api';
import type { Category } from '@/types';
import type { CreateCategoryInput, UpdateCategoryInput } from '@/features/catalog/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

export default function CategoriesManagementTab() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form Fields
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch Categories
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: fetchCategories,
  });

  // Flatten parent & subcategories
  const allCategoriesList = useMemo(() => {
    const list: Category[] = [];
    categories.forEach((cat) => {
      list.push(cat);
      if (cat.children && cat.children.length > 0) {
        cat.children.forEach((child) => list.push(child));
      }
    });
    return list;
  }, [categories]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: (input: CreateCategoryInput) => createCategory(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      closeModal();
    },
    onError: (err: unknown) => {
      setFormError(err instanceof Error ? err.message : 'Failed to create category');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (input: UpdateCategoryInput) => updateCategory(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      closeModal();
    },
    onError: (err: unknown) => {
      setFormError(err instanceof Error ? err.message : 'Failed to update category');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (err: unknown) => {
      alert(err instanceof Error ? err.message : 'Failed to delete category');
    },
  });

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return allCategoriesList.filter((cat) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const mAr = cat.name_ar?.toLowerCase().includes(q);
        const mEn = cat.name_en?.toLowerCase().includes(q);
        const mSlug = cat.slug?.toLowerCase().includes(q);
        if (!mAr && !mEn && !mSlug) return false;
      }
      if (filterActive === 'active' && !cat.is_active) return false;
      if (filterActive === 'inactive' && cat.is_active) return false;
      return true;
    });
  }, [allCategoriesList, searchQuery, filterActive]);

  const openAddModal = () => {
    setEditingCategory(null);
    setNameAr('');
    setNameEn('');
    setSlug('');
    setImageUrl('');
    setSortOrder(String(allCategoriesList.length + 1));
    setIsActive(true);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setNameAr(cat.name_ar);
    setNameEn(cat.name_en);
    setSlug(cat.slug);
    setImageUrl(cat.image_url || '');
    setSortOrder(String(cat.sort_order || 0));
    setIsActive(cat.is_active);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormError(null);
  };

  const handleNameChange = (valAr: string) => {
    setNameAr(valAr);
    if (!editingCategory && !slug) {
      // Auto-generate clean slug
      const generated = valAr
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\u0621-\u064A]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generated);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!nameAr.trim() || !nameEn.trim()) {
      setFormError(isAr ? 'يرجى إدخال اسم القسم بالعربية والإنجليزية' : 'Please provide category name in Arabic and English');
      return;
    }

    const cleanSlug = (slug || nameEn || nameAr)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0621-\u064A]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!cleanSlug) {
      setFormError(isAr ? 'يرجى إدخال رمز تعريف (Slug) صحيح' : 'Please provide a valid slug');
      return;
    }

    const payload = {
      name_ar: nameAr.trim(),
      name_en: nameEn.trim(),
      slug: cleanSlug,
      image_url: imageUrl.trim() || null,
      sort_order: parseInt(sortOrder, 10) || 0,
      is_active: isActive,
    };

    if (editingCategory) {
      updateMutation.mutate({
        id: editingCategory.id,
        ...payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleToggleStatus = (cat: Category) => {
    updateMutation.mutate({
      id: cat.id,
      is_active: !cat.is_active,
    });
  };

  const handleDelete = (cat: Category) => {
    const confirmMsg = isAr
      ? `هل أنت متأكد من حذف قسم "${cat.name_ar}"؟`
      : `Are you sure you want to delete "${cat.name_en}"?`;
    if (window.confirm(confirmMsg)) {
      deleteMutation.mutate(cat.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Search, Filters & Add Button */}
      <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-foreground-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث عن قسم بالاسم أو الرمز...' : 'Search categories...'}
              className="w-full rounded-2xl border border-surface-border bg-surface-muted/40 py-2.5 ps-10 pe-4 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-surface-border p-1 bg-surface-muted/50 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFilterActive('all')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  filterActive === 'all' ? 'bg-white shadow-xs font-bold text-foreground' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'الكل' : 'All'} ({allCategoriesList.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterActive('active')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  filterActive === 'active' ? 'bg-white shadow-xs font-bold text-emerald-800' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'النشطة' : 'Active'}
              </button>
              <button
                type="button"
                onClick={() => setFilterActive('inactive')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  filterActive === 'inactive' ? 'bg-white shadow-xs font-bold text-rose-800' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'المعطلة' : 'Inactive'}
              </button>
            </div>

            <Button
              onClick={openAddModal}
              className="px-4 py-2 text-xs font-bold shadow-sm flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>{isAr ? 'إضافة قسم جديد' : 'Add Category'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Categories Table */}
      <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="py-16 text-center text-foreground-muted">
            <FolderTree size={40} className="mx-auto text-foreground-subtle mb-3" />
            <h3 className="text-base font-bold text-foreground">
              {isAr ? 'لم يتم العثور على أقسام' : 'No categories found'}
            </h3>
            <p className="text-xs text-foreground-muted mt-1">
              {isAr ? 'جرب تغيير كلمة البحث أو قم بإضافة قسم جديد.' : 'Try adjusting your search query or add a category.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-surface-muted/50 border-b border-surface-border text-foreground-muted text-xs">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'الصورة' : 'Icon'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'اسم القسم (عربي)' : 'Name (AR)'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'اسم القسم (إنجليزي)' : 'Name (EN)'}</th>
                  <th className="py-3 px-4 text-start font-semibold">Slug</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الترتيب' : 'Order'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'الإجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-surface-muted/20 transition-colors">
                    {/* Thumbnail */}
                    <td className="py-3 px-4">
                      <div className="h-10 w-10 rounded-xl bg-surface-muted border border-surface-border p-1 flex items-center justify-center overflow-hidden">
                        {cat.image_url ? (
                          <img
                            src={cat.image_url}
                            alt=""
                            className="h-full w-full object-contain rounded-lg"
                          />
                        ) : (
                          <span className="text-base">📁</span>
                        )}
                      </div>
                    </td>

                    {/* Arabic Name */}
                    <td className="py-3 px-4 font-bold text-foreground">
                      {cat.name_ar}
                    </td>

                    {/* English Name */}
                    <td className="py-3 px-4 font-medium text-foreground-muted">
                      {cat.name_en}
                    </td>

                    {/* Slug */}
                    <td className="py-3 px-4 font-mono text-xs text-foreground-subtle">
                      {cat.slug}
                    </td>

                    {/* Sort Order */}
                    <td className="py-3 px-4 text-center font-bold text-foreground">
                      {cat.sort_order ?? 0}
                    </td>

                    {/* Status Toggle */}
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(cat)}
                        className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-all',
                          cat.is_active
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                        )}
                      >
                        {cat.is_active ? <Check size={12} /> : <X size={12} />}
                        <span>{cat.is_active ? (isAr ? 'نشط' : 'Active') : (isAr ? 'معطل' : 'Inactive')}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="p-1.5 rounded-xl border border-surface-border text-foreground hover:bg-surface-muted hover:border-brand-400 transition-colors"
                          title={isAr ? 'تعديل القسم' : 'Edit category'}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                          title={isAr ? 'حذف القسم' : 'Delete category'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-surface-border space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <FolderTree size={20} />
                </div>
                <h3 className="text-base sm:text-lg font-black text-foreground">
                  {editingCategory
                    ? isAr
                      ? 'تعديل بيانات القسم'
                      : 'Edit Category'
                    : isAr
                    ? 'إضافة قسم جديد'
                    : 'Add New Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'اسم القسم بالعربية' : 'Category Name (Arabic)'} *
                </label>
                <Input
                  value={nameAr}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="مثال: الخضروات والفواكه الطازجة"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'اسم القسم بالإنجليزية' : 'Category Name (English)'} *
                </label>
                <Input
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Fruits & Vegetables"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'الرمز التعريفي (Slug)' : 'Category Slug'} *
                  </label>
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="fruits-vegetables"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'ترتيب الظهور' : 'Sort Order'}
                  </label>
                  <Input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'رابط أو مسار أيقونة/صورة القسم' : 'Image URL or Path'}
                </label>
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/categories/fruits-vegetables.png"
                />
                <p className="text-[11px] text-foreground-subtle mt-1">
                  {isAr ? 'يمكنك استخدام مسار محلي من مجلد public مثل /categories/name.png' : 'Use relative path like /categories/name.png or web URL'}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="categoryIsActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
                />
                <label htmlFor="categoryIsActive" className="font-bold text-foreground cursor-pointer">
                  {isAr ? 'القسم مفعل وظاهر للعملاء بالمتجر' : 'Category is active and visible'}
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
                <Button type="button" variant="secondary" onClick={closeModal}>
                  {isAr ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="font-bold px-5"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 size={14} className="animate-spin me-1.5" />
                  )}
                  <span>{editingCategory ? (isAr ? 'حفظ التعديلات' : 'Save Changes') : (isAr ? 'إضافة القسم' : 'Create')}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
