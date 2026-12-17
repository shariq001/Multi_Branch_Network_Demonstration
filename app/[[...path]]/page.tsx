import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path } = await params;
  if (
    path &&
    !["devices", "routing", "security", "terminal", "traffic"].includes(
      path.join("/"),
    )
  )
    notFound();
  return null;
}
