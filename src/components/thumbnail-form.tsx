import { fileSave } from "browser-fs-access";
import { useAtomValue } from "jotai";
import { CanvasSink } from "mediabunny";
import { startTransition, useEffect, useState } from "react";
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
	const [blobs, setBlobs] = useState<Blob[]>([]);
	const sourceFile = useAtomValue(sourceFileAtom);
	const [thumbs, setThumbs] = useState(10);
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

			setProgressStatus("processing");
			for await (const wrappedCanvas of sink.canvasesAtTimestamps(timestamps)) {
				if (wrappedCanvas) {
					const canvasElement = wrappedCanvas.canvas as HTMLCanvasElement;
					canvasElement.toBlob(
						(blob) => {
							startTransition(() => {
								setProgress((prev) => prev - 1);

								if (blob) {
									// FIX: need better way to manage blobs
									setBlobs((prev) => [...prev, blob]);
								}
							});
						},
						"image/webp",
						0.5, // quality
					);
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
		<>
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
							<input
								className="text-white w-16 border rounded p-1"
								value={thumbs}
								onChange={(e) => {
									const value = Number(e.currentTarget.value);

									if (value <= 10) {
										setThumbs(value);
									}
								}}
							/>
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

			<Card className="border-zinc-800/50 bg-zinc-900/30 mt-2">
				<CardHeader>
					<CardTitle className="text-zinc-100 flex items-center gap-2">
						<FolderOpenIcon className="w-5 h-5" />
						Preview Thumbnails
					</CardTitle>
					<CardDescription className="text-zinc-500">
						Click to Download
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
						{blobs.length > 0 &&
							blobs.map((b, i) => {
								const url = URL.createObjectURL(b);

								return (
									<img
										alt="generated image"
										className="cursor-pointer rounded"
										key={i}
										src={url}
										onLoad={() => {
											URL.revokeObjectURL(url);
										}}
										onClick={async () => {
											await fileSave(b);
										}}
									/>
								);
							})}
					</div>
				</CardContent>
			</Card>
		</>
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
