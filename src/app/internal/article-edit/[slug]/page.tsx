import { notFound } from 'next/navigation';

import { getArticleBySlug } from '@/lib/api/articles';
import { apiGetAllIssueNumbers } from '@/lib/api/issues';
import { apiGetBasicUserList } from '@/lib/api/users';
import { requireArticlePermission } from '@/lib/helpers/articlePermissions';

import ArticleEditForm from './ArticleEditForm';
import { FormError } from '@/design-system/components/FormError';

type ArticleEditPageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Loads an existing article and author options for the editing form.
 * Requires the same permissions as article submission.
 */
export default async function ArticleEditPage({
  params,
}: ArticleEditPageProps) {
  // Check access before fetching the article or user list.
  await requireArticlePermission();

  const { slug } = await params;

  // Load independent requests together.
  const [articleResult, usersResult, issuesResult] = await Promise.all([
    getArticleBySlug(slug),
    apiGetBasicUserList(),
    apiGetAllIssueNumbers(),
  ]);

  if (!articleResult.ok) {
    return (
      <FormError error={`Unable to load article: ${articleResult.error}`} />
    );
  }

  if (!articleResult.data) {
    notFound();
  }

  if (!usersResult.ok) {
    return (
      <FormError
        error={`Unable to load author options: ${usersResult.error}`}
      />
    );
  }

  return (
    <ArticleEditForm
      key={articleResult.data.slug}
      article={articleResult.data}
      basicUsers={usersResult.data}
      issueNumbers={issuesResult.ok ? issuesResult.data : []}
    />
  );
}
