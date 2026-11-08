import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import type { CategoryPayload } from "@/types/finance.types";
import { useCategories, useCategoryTree, useCreateCategory } from "@/features/api-hooks";

const categoryTypes = ["expense", "income", "savings", "investment", "debt", "transfer"];

export function CategoriesPage() {
  const categories = useCategories({ includeArchived: false });
  const categoryTree = useCategoryTree();
  const createCategory = useCreateCategory();
  const [form, setForm] = useState<CategoryPayload>({
    name: "",
    type: "expense",
    parentId: "",
    description: "",
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createCategory.mutate(
      {
        ...form,
        parentId: form.parentId || null,
      },
      {
        onSuccess: () =>
          setForm({ name: "", type: "expense", parentId: "", description: "" }),
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Categories"
        description="Keep all financial categories dynamic and backend-owned."
      />

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Create category" />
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
            <button className="button button--primary form-grid__wide" disabled={createCategory.isPending} type="submit">
              <Plus aria-hidden="true" size={16} />
              {createCategory.isPending ? "Saving..." : "Create category"}
            </button>
          </form>
        </Surface>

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
                <b>{category.status ?? "active"}</b>
              </article>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
