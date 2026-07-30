import ReencodeForm from "@/components/reencode-form";
import SourceFile from "@/components/source-file";
import ThumbnailForm from "@/components/thumbnail-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const videoTabs = {
	thumbnail: { title: "Thumbnail" },
	format: { title: "Format" },
} as const;

export default function VideoEditor() {
	return (
		<>
			<SourceFile />
			<Tabs defaultValue={videoTabs.thumbnail.title}>
				<TabsList className="grid w-full grid-cols-2 bg-zinc-900/30 p-1 rounded-lg h-auto">
					{Object.values(videoTabs).map((tab) => (
						<TabsTrigger
							className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-100 text-zinc-80 rounded-md py-2 font-medium transition-all cursor-pointer"
							key={tab.title}
							value={tab.title}
						>
							{tab.title}
						</TabsTrigger>
					))}
				</TabsList>
				<TabsContent className="mt-6" value={videoTabs.thumbnail.title}>
					<ThumbnailForm />
				</TabsContent>
				<TabsContent className="mt-6" value={videoTabs.format.title}>
					<ReencodeForm />
				</TabsContent>
			</Tabs>
		</>
	);
}
