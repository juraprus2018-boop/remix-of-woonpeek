import { blogPostOptions, blogPostsOptions } from "@/hooks/useBlog";
import { notFound } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import BlogPost from "@/pages/BlogPost";

export const Route = createFileRoute("/en/blog/$slug/")({
  loader: async ({ context, params }) => {
    const post = await context.queryClient.ensureQueryData(blogPostOptions(params.slug));
    if (!post || post.status !== "published") throw notFound();
    await context.queryClient.ensureQueryData(blogPostsOptions(true));
    return post;
  },
  component: BlogPost,
});
