import "./app.css";

import { lazy, Suspense } from "react";
import FullScreenLoader from "@/components/full-screen-loader";
import { ImageIcon, MovieCreationIcon } from "@/components/icons";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const VideoEditor = lazy(() => import("@/components/video-editor"));
const ImageEditor = lazy(() => import("@/components/image-editor"));

export default function App() {
	return (
		<main className="min-h-dvh h-full bg-linear-to-br from-zinc-950 via-zinc-900 to-zinc-950">
			<header className="border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-sm sticky top-0 z-10">
				<div className="container mx-auto px-4 py-4">
					<div className="flex items-center gap-3">
						<div className="p-2 rounded-xl">
							<MovieCreationIcon className="w-6 h-6 text-white" />
						</div>
						<div>
							<h1 className="text-xl font-semibold text-zinc-100">Thumbi</h1>
							<p className="text-xs text-zinc-500">Media Processing Tool</p>
						</div>
					</div>
				</div>
			</header>

			<div className="container mx-auto px-4 py-6 max-w-3xl">
				<Tabs defaultValue="video" className="space-y-6">
					<TabsList className="grid w-full grid-cols-2 bg-zinc-900/50 border p-1 rounded-xl h-auto">
						<TabsTrigger
							className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-80 rounded-lg py-2.5 font-medium transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
							value="video"
						>
							<MovieCreationIcon className="w-4 h-4" />
							Video
						</TabsTrigger>
						<TabsTrigger
							className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-80 rounded-lg py-2.5 font-medium transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
							value="image"
						>
							<ImageIcon className="w-4 h-4" />
							Image
						</TabsTrigger>
					</TabsList>

					<TabsContent value="video" className="space-y-6">
						<Suspense fallback={"loading"}>
							<VideoEditor />
						</Suspense>
					</TabsContent>

					<TabsContent value="image" className="space-y-6">
						<Suspense fallback={"loading"}>
							<ImageEditor />
						</Suspense>
					</TabsContent>
				</Tabs>
			</div>
			<Toaster />
			<FullScreenLoader />
		</main>
	);
}
