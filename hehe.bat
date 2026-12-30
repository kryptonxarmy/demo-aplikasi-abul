REM ============================================
REM TAMBAHKAN FOLDER YANG BELUM ADA
REM ============================================

REM Folder admin/(protected) - tambahkan subfolder yang belum ada
mkdir "app\admin\(protected)\bookings" 2>nul
mkdir "app\admin\(protected)\calendar" 2>nul
mkdir "app\admin\(protected)\jobs\[id]" 2>nul
mkdir "app\admin\(protected)\inquiries" 2>nul
mkdir "app\admin\(protected)\transactions" 2>nul
mkdir "app\admin\(protected)\galleries" 2>nul
mkdir "app\admin\(protected)\editing" 2>nul

REM Folder API admin - tambahkan yang belum ada
mkdir "app\api\admin\bookings" 2>nul
mkdir "app\api\admin\jobs" 2>nul
mkdir "app\api\admin\calendar" 2>nul
mkdir "app\api\admin\transactions" 2>nul
mkdir "app\api\admin\galleries" 2>nul
mkdir "app\api\admin\editing" 2>nul

REM Folder API lainnya
mkdir "app\api\gallery\[token]" 2>nul
mkdir "app\api\gallery\selections" 2>nul
mkdir "app\api\auth" 2>nul

REM Folder halaman utama yang belum ada
mkdir "app\calendar" 2>nul
mkdir "app\gallery\[token]" 2>nul

REM Folder src/features yang belum ada
mkdir "src\features\calendar" 2>nul
mkdir "src\features\calendar\components" 2>nul
mkdir "src\features\calendar\hooks" 2>nul
mkdir "src\features\calendar\pages" 2>nul
mkdir "src\features\calendar\store" 2>nul
mkdir "src\features\calendar\types" 2>nul
mkdir "src\features\jobs" 2>nul
mkdir "src\features\jobs\components" 2>nul
mkdir "src\features\jobs\hooks" 2>nul
mkdir "src\features\jobs\pages" 2>nul
mkdir "src\features\jobs\store" 2>nul
mkdir "src\features\jobs\types" 2>nul
mkdir "src\features\galleries" 2>nul
mkdir "src\features\galleries\components" 2>nul
mkdir "src\features\galleries\hooks" 2>nul
mkdir "src\features\galleries\services" 2>nul
mkdir "src\features\galleries\pages" 2>nul
mkdir "src\features\galleries\store" 2>nul
mkdir "src\features\galleries\types" 2>nul
mkdir "src\features\editing" 2>nul
mkdir "src\features\editing\components" 2>nul
mkdir "src\features\editing\hooks" 2>nul
mkdir "src\features\editing\pages" 2>nul
mkdir "src\features\editing\store" 2>nul
mkdir "src\features\editing\types" 2>nul
mkdir "src\features\transactions" 2>nul

REM Folder src lainnya
mkdir "src\components\ui" 2>nul
mkdir "src\server" 2>nul
mkdir "src\server\drive" 2>nul
mkdir "src\server\services" 2>nul
mkdir "src\server\repositories" 2>nul
mkdir "src\lib\validations" 2>nul
mkdir "src\store" 2>nul

REM ============================================
REM BUAT FILE-FILE YANG BELUM ADA
REM ============================================

REM File di app/admin/(protected)
if not exist "app\admin\(protected)\bookings\page.tsx" echo. > "app\admin\(protected)\bookings\page.tsx"
if not exist "app\admin\(protected)\calendar\page.tsx" echo. > "app\admin\(protected)\calendar\page.tsx"
if not exist "app\admin\(protected)\jobs\page.tsx" echo. > "app\admin\(protected)\jobs\page.tsx"
if not exist "app\admin\(protected)\jobs\[id]\page.tsx" echo. > "app\admin\(protected)\jobs\[id]\page.tsx"
if not exist "app\admin\(protected)\inquiries\page.tsx" echo. > "app\admin\(protected)\inquiries\page.tsx"
if not exist "app\admin\(protected)\transactions\page.tsx" echo. > "app\admin\(protected)\transactions\page.tsx"
if not exist "app\admin\(protected)\galleries\page.tsx" echo. > "app\admin\(protected)\galleries\page.tsx"
if not exist "app\admin\(protected)\editing\page.tsx" echo. > "app\admin\(protected)\editing\page.tsx"

REM File API routes
if not exist "app\api\admin\bookings\route.ts" echo. > "app\api\admin\bookings\route.ts"
if not exist "app\api\admin\jobs\route.ts" echo. > "app\api\admin\jobs\route.ts"
if not exist "app\api\admin\calendar\route.ts" echo. > "app\api\admin\calendar\route.ts"
if not exist "app\api\admin\inquiries\route.ts" echo. > "app\api\admin\inquiries\route.ts"
if not exist "app\api\admin\transactions\route.ts" echo. > "app\api\admin\transactions\route.ts"
if not exist "app\api\admin\galleries\route.ts" echo. > "app\api\admin\galleries\route.ts"
if not exist "app\api\admin\editing\route.ts" echo. > "app\api\admin\editing\route.ts"
if not exist "app\api\gallery\[token]\route.ts" echo. > "app\api\gallery\[token]\route.ts"
if not exist "app\api\gallery\selections\route.ts" echo. > "app\api\gallery\selections\route.ts"
if not exist "app\api\auth\route.ts" echo. > "app\api\auth\route.ts"

REM File halaman utama
if not exist "app\calendar\page.tsx" echo. > "app\calendar\page.tsx"
if not exist "app\gallery\[token]\page.tsx" echo. > "app\gallery\[token]\page.tsx"

REM File components galleries
if not exist "src\features\galleries\components\GalleryGrid.tsx" echo. > "src\features\galleries\components\GalleryGrid.tsx"
if not exist "src\features\galleries\components\GalleryLightbox.tsx" echo. > "src\features\galleries\components\GalleryLightbox.tsx"
if not exist "src\features\galleries\components\PhotoCard.tsx" echo. > "src\features\galleries\components\PhotoCard.tsx"
if not exist "src\features\galleries\components\PhotoSelectionBar.tsx" echo. > "src\features\galleries\components\PhotoSelectionBar.tsx"

REM File hooks galleries
if not exist "src\features\galleries\hooks\useGallery.ts" echo. > "src\features\galleries\hooks\useGallery.ts"
if not exist "src\features\galleries\hooks\usePhotoSelection.ts" echo. > "src\features\galleries\hooks\usePhotoSelection.ts"

REM File services galleries
if not exist "src\features\galleries\services\galleryService.ts" echo. > "src\features\galleries\services\galleryService.ts"

REM Index files untuk features baru
if not exist "src\features\calendar\index.ts" echo. > "src\features\calendar\index.ts"
if not exist "src\features\jobs\index.ts" echo. > "src\features\jobs\index.ts"
if not exist "src\features\galleries\index.ts" echo. > "src\features\galleries\index.ts"
if not exist "src\features\editing\index.ts" echo. > "src\features\editing\index.ts"

REM File server/drive
if not exist "src\server\drive\driveClient.ts" echo. > "src\server\drive\driveClient.ts"
if not exist "src\server\drive\driveScraper.ts" echo. > "src\server\drive\driveScraper.ts"
if not exist "src\server\drive\driveParser.ts" echo. > "src\server\drive\driveParser.ts"
if not exist "src\server\drive\driveTypes.ts" echo. > "src\server\drive\driveTypes.ts"

REM File server/services
if not exist "src\server\services\bookingService.ts" echo. > "src\server\services\bookingService.ts"
if not exist "src\server\services\jobService.ts" echo. > "src\server\services\jobService.ts"
if not exist "src\server\services\galleryService.ts" echo. > "src\server\services\galleryService.ts"
if not exist "src\server\services\selectionService.ts" echo. > "src\server\services\selectionService.ts"
if not exist "src\server\services\transactionService.ts" echo. > "src\server\services\transactionService.ts"