import { NextRequest, NextResponse } from "next/server";
import {
  DriveScrapeError,
  scrapePublicDrivePhotos,
  type DrivePhotosResponse,
} from "@/src/lib/drivePhotoScraper";

export type { DrivePhotoItem, DrivePhotosResponse } from "@/src/lib/drivePhotoScraper";

const DEFAULT_FOLDER_URL =
  "https://drive.google.com/drive/folders/1Wym0CMviqFFmA4leU_s7hS9VQXcOkKQs?usp=sharing";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const input =
    searchParams.get("url") ??
    searchParams.get("folderId") ??
    DEFAULT_FOLDER_URL;

  try {
    const data = await scrapePublicDrivePhotos(input);
    return NextResponse.json(data satisfies DrivePhotosResponse);
  } catch (error) {
    if (error instanceof DriveScrapeError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Error saat memproses folder Google Drive:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat memproses folder Google Drive." },
      { status: 500 }
    );
  }
}
