import { NextResponse } from "next/server";
import { GalleryStatus } from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";

interface GalleryRouteContext {
  params: Promise<{ token: string }>;
}

export async function GET(
  _request: Request,
  context: GalleryRouteContext
) {
  const { token } = await context.params;
  if (!token || token.length > 128) {
    return NextResponse.json(
      { success: false, message: "Tautan galeri tidak valid." },
      { status: 404, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const gallery = await prisma.gallery.findFirst({
      where: {
        accessToken: token,
        status: GalleryStatus.PUBLISHED,
      },
      select: {
        id: true,
        type: true,
        photos: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
          select: {
            id: true,
            name: true,
            thumbnailUrl: true,
            fullUrl: true,
            driveViewUrl: true,
            position: true,
          },
        },
      },
    });

    if (!gallery) {
      return NextResponse.json(
        { success: false, message: "Galeri tidak ditemukan atau tidak tersedia." },
        { status: 404, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Galeri berhasil dimuat.",
        data: gallery,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mengambil galeri publik:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil galeri." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
