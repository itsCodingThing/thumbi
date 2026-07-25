import { useAtomValue } from "jotai";
import { CanvasSink } from "mediabunny";
import { startTransition, useState } from "react";
import { toast } from "sonner";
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
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function ThumbnailForm() {
	const sourceFile = useAtomValue(sourceFileAtom);
	const [thumbs, setThumbs] = useState(50);
	const [progress, setProgress] = useState(thumbs);
	const [progressStatus, setProgressStatus] = useState<
		"idle" | "processing" | "finished"
	>("idle");

	const generateThumbnail = async () => {
		try {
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

			const displayWidth = sourceFile.stats.width;
			const displayHeight = sourceFile.stats.height;

			const firstTimestamp = sourceFile.stats.startDuration;
			const lastTimestamp = sourceFile.stats.duration;

			// array of timestamps at different positions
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

			// FIX: only works in the chrome
			const dirHandle = await window.showDirectoryPicker();

			setProgressStatus("processing");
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

						startTransition(() => {
							setProgress((prev) => prev - 1);
						});
					}, "image/jpg");
				} else {
					// TODO: Add something to indicate that the thumbnail is missing
				}
			}

			setProgressStatus("finished");
			setProgress(thumbs);
		} catch (error) {
			toast.error(`${error}`);
		} finally {
			setProgressStatus("idle");
		}
	};

	return (
		<Card className="border-zinc-800/50 bg-zinc-900/30">
			<CardHeader>
				<CardTitle className="text-zinc-100 flex items-center gap-2">
					<FolderOpenIcon className="w-5 h-5" />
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
						<span className="text-sm text-white font-semibold px-2.5 py-0.5 rounded-md">
							{thumbs}
						</span>
					</div>
				</div>

				<Button
					type="button"
					className="w-full cursor-pointer hover:bg-zinc-800 border text-white font-medium py-6"
					onClick={generateThumbnail}
				>
					Generate Thumbnails
				</Button>
				{progressStatus === "processing" && (
					<ProgressStatus progress={thumbs - progress} />
				)}
			</CardContent>
		</Card>
	);
}

interface ProgressStatsProps {
	progress: number;
	onCancel?: () => void;
}

function ProgressStatus(props: ProgressStatsProps) {
	return (
		<Dialog open={true}>
			<DialogContent showCloseButton={false}>
				<p className="text-2xl text-center">
					{props.progress} <span className="animate-pulse">processing...</span>
				</p>
				<Button
					type="button"
					className="w-full cursor-pointer font-medium py-6"
					onClick={props.onCancel}
				>
					Cancel
				</Button>
			</DialogContent>
		</Dialog>
	);
}
