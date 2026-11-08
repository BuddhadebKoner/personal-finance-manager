import { useState, type FormEvent } from "react";
import { Edit3, Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Category, CategoryPayload } from "@/types/finance.types";
import { useCategories, useCategoryTree, useCreateCategory, useUpdateCategory } from "@/features/api-hooks";

const categoryTypes = ["expense", "income", "savings", "investment", "debt", "transfer"];
const emptyCategoryForm: CategoryPayload = {
  name: "",
  type: "expense",
  parentId: "",
  description: "",
};

export function CategoriesPage() {
  const categories = useCategories({ includeArchived: false });
  const categoryTree = useCategoryTree();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryPayload>(emptyCategoryForm);
  const [editForm, setEditForm] = useState<CategoryPayload>(emptyCategoryForm);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createCategory.mutate(
      {
        ...form,
        parentId: form.parentId || null,
      },
      {
        onSuccess: () => {
          setForm(emptyCategoryForm);
          setCreateOpen(false);
        },
      }
    );
  }

  function openEdit(category: Category) {
    setEditingCategory(category);
    setEditForm({
      name: category.name,
      icon: category.icon ?? "",
      color: category.color ?? "",
      description: category.description ?? "",
    });
  }

  function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCategory) return;

    updateCategory.mutate(
      {
        id: editingCategory._id,
        data: editForm,
      },
      {
        onSuccess: () => setEditingCategory(null),
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Categories"
        description="Keep all financial categories dynamic and backend-owned."
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="button button--primary" type="button">
                <Plus aria-hidden="true" size={16} />
                Create category
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create category</DialogTitle>
                <DialogDescription>Create a dynamic category for transactions, budgets, and reports.</DialogDescription>
              </DialogHeader>
              <form className="form-grid" onSubmit={handleSubmit}>
                <label>
                  Name
                  <input
                    required
                    value={String(form.name ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  />
                </label>
                <label>
                  Type
                  <select
                    required
                    value={String(form.type)}
                    onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                  >
                    {categoryTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Parent
                  <select
                    value={String(form.parentId ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, parentId: event.target.value }))}
                  >
                    <option value="">No parent</option>
                    {(categories.data ?? []).map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Description
                  <input
                    value={String(form.description ?? "")}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, description: event.target.value }))
                    }
                  />
                </label>
                <DialogFooter className="form-grid__wide">
                  <DialogClose asChild>
                    <button className="button button--secondary" type="button">
                      Cancel
                    </button>
                  </DialogClose>
                  <button className="button button--primary" disabled={createCategory.isPending} type="submit">
                    {createCategory.isPending ? "Saving..." : "Create category"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Surface>
          <SectionTitle title="Category tree" />
          {categoryTree.isLoading ? <LoadingState label="Loading category tree" /> : null}
          {categoryTree.isError ? (
            <ErrorState
              error={categoryTree.error}
              title="Could not load categories"
              onRetry={() => void categoryTree.refetch()}
            />
          ) : null}
          {!categoryTree.isLoading && !categoryTree.isError && categoryTree.data?.length === 0 ? (
            <EmptyState title="No categories yet" description="Create categories before budgeting or tagging transactions." />
          ) : null}
          <div className="list-stack">
            {(categoryTree.data ?? []).map((category) => (
              <article className="list-row" key={category._id}>
                <span>
                  <strong>{category.name}</strong>
                  <small>{category.type} - {(category.children ?? []).length} children</small>
                </span>
                <div className="row-actions">
                  <b>{category.status ?? "active"}</b>
                  <button
                    aria-label={`Edit ${category.name}`}
                    className="icon-button"
                    type="button"
                    onClick={() => openEdit(category)}
                  >
                    <Edit3 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Surface>

      <Dialog open={Boolean(editingCategory)} onOpenChange={(open) => !open && setEditingCategory(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit category</DialogTitle>
            <DialogDescription>Update category display details. Type and parent stay fixed for data integrity.</DialogDescription>
          </DialogHeader>
          <form className="form-grid" onSubmit={handleEdit}>
            <label>
              Name
              <input
                required
                value={String(editForm.name ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))}
              />
            </label>
            <label>
              Icon
              <input
                value={String(editForm.icon ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, icon: event.target.value }))}
              />
            </label>
            <label>
              Color
              <input
                value={String(editForm.color ?? "")}
                onChange={(event) => setEditForm((current) => ({ ...current, color: event.target.value }))}
              />
            </label>
            <label className="form-grid__wide">
              Description
              <input
                value={String(editForm.description ?? "")}
                onChange={(event) =>
                  setEditForm((current) => ({ ...current, description: event.target.value }))
                }
              />
            </label>
            <DialogFooter className="form-grid__wide">
              <DialogClose asChild>
                <button className="button button--secondary" type="button">
                  Cancel
                </button>
              </DialogClose>
              <button className="button button--primary" disabled={updateCategory.isPending} type="submit">
                {updateCategory.isPending ? "Saving..." : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
