import { blogPostsOptions } from "@/hooks/useBlog";
import { createFileRoute } from "@tanstack/react-router";
import Blog from "@/pages/Blog";

export const Route = createFileRoute("/fr/blog/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(blogPostsOptions(true)),
  component: Blog,
});
