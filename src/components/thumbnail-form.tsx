import { useState } from "react";
import { open as fileOpen } from "@tauri-apps/plugin-dialog";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { useFullScreenLoader } from "@/components/full-screen-loader";
import { sourceFileAtom } from "@/components/source-file";
import { generateThumbnails } from "@/lib/ffmpeg";
import { Slider } from "@/components/ui/slider";
import { FolderOpenIcon } from "@/components/icons";
import { useAtomValue } from "jotai";

export default function ThumbnailForm() {
	const { setScreenLoader } = useFullScreenLoader();
	const sourceFile = useAtomValue(sourceFileAtom);
	const [destination, setDestination] = useState("");
	const [thumbs, setThumbs] = useState(10);

	const whereToSave = async () => {
		const blob = await fileOpen({
			directory: true,
			multiple: false,
			title: "Select folder to save files in",
		});

		if (!blob) {
			throw new Error("select path where to save");
		}

		setDestination(blob);
	};

	const genThumbnail = async () => {
		setScreenLoader(true);
		await generateThumbnails(sourceFile.filePath, destination, {
			count: thumbs,
		});
		setScreenLoader(false);
	};

	const isDisabled = !sourceFile.fileInfo || !destination;

	return (
		<Card className="border-zinc-800/50 bg-zinc-900/30">
			<CardHeader>
				<CardTitle className="text-zinc-100 flex items-center gap-2">
					<FolderOpenIcon className="w-5 h-5 text-violet-400" />
					Generate Thumbnails
				</CardTitle>
				<CardDescription className="text-zinc-500">
					Extract multiple frames from your video
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-6">
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<label
							htmlFor="thumbnail-count"
							className="text-sm font-medium text-zinc-300"
						>
							Number of Thumbnails
						</label>
						<span className="text-sm font-semibold text-violet-400 bg-violet-500/10 px-2.5 py-0.5 rounded-md">
							{thumbs}
						</span>
					</div>
					<Slider
						id="thumbnail-count"
						className="py-2"
						min={1}
						max={100}
						value={[thumbs]}
						onValueChange={(val) => {
							setThumbs(val[0]);
						}}
						disabled={!sourceFile.fileInfo}
					/>
					<div className="flex justify-between text-xs text-zinc-500">
						<span>1</span>
						<span>100</span>
					</div>
				</div>

				<div className="space-y-2">
					<label
						htmlFor="output-folder"
						className="text-sm font-medium text-zinc-300"
					>
						Output Location
					</label>
					<div className="flex gap-2">
						<div className="flex-1 px-3 py-2.5 rounded-lg bg-zinc-800/50 border border-zinc-700/50 text-zinc-400 text-sm truncate">
							{destination || "No folder selected"}
						</div>
						<Button
							type="button"
							id="output-folder"
							variant="outline"
							className="cursor-pointer border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
							onClick={whereToSave}
						>
							Browse
						</Button>
					</div>
				</div>

				<Button
					type="button"
					className="w-full cursor-pointer bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium py-6"
					onClick={genThumbnail}
					disabled={isDisabled}
				>
					{isDisabled
						? "Select a video and output folder"
						: "Generate Thumbnails"}
				</Button>
			</CardContent>
		</Card>
	);
}
