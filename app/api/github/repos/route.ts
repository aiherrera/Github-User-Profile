import { NextResponse } from "next/server";
import { githubHeaders, parseJsonSafely } from "@/lib/github";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const username = (searchParams.get("username") || "").trim();
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const sort = searchParams.get("sort") ?? "updated";

  if (!username) {
    return NextResponse.json({ error: "username is required" }, { status: 400 });
  }

  const perPage = 20;
  const headers = githubHeaders();

  try {
    let url: string;
    if (sort === "stars") {
      url = `https://api.github.com/search/repositories?q=user:${encodeURIComponent(username)}&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
    } else {
      url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${perPage}&page=${page}`;
    }

    const res = await fetch(url, {
      headers,
      next: { revalidate: 60 },
    });

    const data = await parseJsonSafely(res);

    if (!res.ok) {
      return NextResponse.json(
        { error: "Unable to fetch repos", status: res.status },
        { status: 502 }
      );
    }

    if (sort === "stars") {
      return NextResponse.json((data as { items?: unknown[] })?.items ?? []);
    }

    return NextResponse.json(data ?? []);
  } catch {
    return NextResponse.json({ error: "Network failure" }, { status: 502 });
  }
}
