import { useAtomValue } from "jotai";
import { CanvasSink } from "mediabunny";
import { useState } from "react";
import { useFullScreenLoader } from "@/components/full-screen-loader";
import { FolderOpenIcon } from "@/components/icons";
import { sourceFileAtom } from "@/components/source-file";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { fileOpenDialog } from "@/lib/file-dialog";

export default function ThumbnailForm() {
	const sourceFile = useAtomValue(sourceFileAtom);
	const [destination, setDestination] = useState("");
	const [thumbs, setThumbs] = useState(10);

	const whereToSave = async () => {
		const blob = await fileOpenDialog({
			directory: true,
			multiple: false,
			title: "Select folder to save files in",
		});

		if (!blob) {
			throw new Error("select path where to save");
		}

		setDestination(blob);
	};

	const generateThumbnail = async () => {
		if (!sourceFile.input) {
			return;
		}

		const videoTrack = await sourceFile.input.getPrimaryVideoTrack();

		if (!videoTrack) {
			throw new Error("File has no video track.");
		}

		if ((await videoTrack.getCodec()) === null) {
			throw new Error("Unsupported video codec.");
		}

		if (!(await videoTrack.canDecode())) {
			throw new Error("Unable to decode the video track.");
		}

		const displayWidth = await videoTrack.getDisplayWidth();
		const displayHeight = await videoTrack.getDisplayHeight();

		const firstTimestamp = await videoTrack.getFirstTimestamp();
		const lastTimestamp = await videoTrack.computeDuration();
		const timestamps = Array.from(
			{ length: thumbs },
			(_, i) =>
				firstTimestamp + (i * (lastTimestamp - firstTimestamp)) / thumbs,
		);

		const sink = new CanvasSink(videoTrack, {
			width: displayWidth,
			height: displayHeight,
			fit: "fill",
		});

		const dirHandle = await window.showDirectoryPicker();

		for await (const wrappedCanvas of sink.canvasesAtTimestamps(timestamps)) {
			if (wrappedCanvas) {
				const canvasElement = wrappedCanvas.canvas as HTMLCanvasElement;
				const fileHandle = await dirHandle.getFileHandle(
					`${window.crypto.randomUUID()}.jpg`,
					{
						create: true,
					},
				);

				const writalbe = await fileHandle.createWritable();

				canvasElement.toBlob(async (blob) => {
					await writalbe.write(blob!);
					await writalbe.close();
				}, "image/jpg");
			} else {
				// Add something to indicate that the thumbnail is missing
			}
		}
	};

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
					onClick={generateThumbnail}
				>
					Generate Thumbnails
				</Button>
			</CardContent>
		</Card>
	);
}
