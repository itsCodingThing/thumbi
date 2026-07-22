import { useState, startTransition, useRef } from "react";
import {
	SupportedVideoEncoders,
	SupportedVideoFormats,
	type VideoFormat,
	type VideoEncoder,
	isSupportedVideoFormat,
	isSupportedVideoEncoder,
} from "@/lib/ffmpeg";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { sourceFileAtom } from "@/components/source-file";
import { RefreshIcon, VideoFileIcon } from "@/components/icons";
import { useAtomValue } from "jotai";
import { fileSave } from "browser-fs-access";
import {
	Conversion,
	Mp4OutputFormat,
	Output,
	QUALITY_VERY_LOW,
	StreamTarget,
} from "mediabunny";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const formatLabels: Record<VideoFormat, { label: string; desc: string }> = {
	mp4: { label: "MP4", desc: "Most compatible" },
	mkv: { label: "MKV", desc: "Flexible container" },
	avi: { label: "AVI", desc: "Legacy format" },
};

const encoderLabels: Record<VideoEncoder, { label: string; desc: string }> = {
	h264: { label: "h264", desc: "Most compatible" },
	h265: { label: "h265", desc: "Better Image" },
	avi: { label: "avi", desc: "Mordern Better Image but Slow" },
};

type ProgressStatus = "idle" | "processing" | "finished";

export default function ReencodeForm() {
	const sourcePath = useAtomValue(sourceFileAtom);
	const [format, setFormat] = useState<VideoFormat>("mp4");
	const [encoder, setEncoder] = useState<VideoEncoder>("h264");
	const [progress, setProgress] = useState(0);
	const [progressStatus, setProgressStatus] = useState<ProgressStatus>("idle");
	const currentConversionRef = useRef<Conversion | null>(null);

	const change = async () => {
		if (!sourcePath.input) {
			return;
		}

		const handle = await fileSave(new Blob(), { fileName: "unknown" });
		if (!handle) {
			return;
		}

		const writableStream = await handle.createWritable();

		const output = new Output({
			target: new StreamTarget(writableStream),
			format: new Mp4OutputFormat(),
		});

		// Initialize the conversion process
		const currentConversion = await Conversion.init({
			input: sourcePath.input,
			output,
			tracks: "primary", // Keep only one track per type
			video: {
				width: 720,
			},
			audio: {
				codec: "opus",
				bitrate: QUALITY_VERY_LOW,
			},
		});

		// store conversion instance to use elsewhere
		currentConversionRef.current = currentConversion;

		if (!currentConversion.isValid) {
			console.info(currentConversion.discardedTracks);

			throw new Error(
				"Conversion is invalid and cannot be executed; see the console for more.",
			);
		}

		currentConversion.onProgress = (newProgress, _newProcessedTime) => {
			startTransition(() => {
				setProgress(Math.floor(newProgress * 100));
			});
		};

		setProgressStatus("processing");

		// Start the conversion process
		await currentConversion.execute();
		setProgressStatus("finished");
	};

	return (
		<Card className="border-zinc-800/50 bg-zinc-900/30">
			<CardHeader>
				<CardTitle className="text-zinc-100 flex items-center gap-2">
					<RefreshIcon className="w-5 h-5 text-violet-400" />
					Re-encode Video
				</CardTitle>
				<CardDescription className="text-zinc-500">
					Convert video to a different format
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-6">
				<div className="flex gap-2">
					<div className="space-y-2">
						<label
							htmlFor="format-select"
							className="text-sm font-medium text-zinc-300"
						>
							Output Format
						</label>
						<Select
							value={format}
							onValueChange={(v) => {
								if (isSupportedVideoFormat(v)) {
									setFormat(v);
								}
							}}
						>
							<SelectTrigger
								id="format-select"
								className="cursor-pointer bg-zinc-800/50 border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600"
							>
								<div className="flex items-center gap-2">
									<VideoFileIcon className="w-4 h-4 text-zinc-500" />
									<SelectValue placeholder="Select format" />
								</div>
							</SelectTrigger>
							<SelectContent className="bg-zinc-900 border-zinc-800">
								{SupportedVideoFormats.map((f) => (
									<SelectItem
										className="cursor-pointer focus:bg-zinc-800 focus:text-zinc-100"
										value={f}
										key={f}
									>
										<div className="flex items-center gap-2">
											<span className="font-medium">
												{formatLabels[f].label}
											</span>
											<span className="text-zinc-500 text-sm">
												{formatLabels[f].desc}
											</span>
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="space-y-2">
						<label
							htmlFor="format-select"
							className="text-sm font-medium text-zinc-300"
						>
							Encoder
						</label>
						<Select
							value={encoder}
							onValueChange={(v) => {
								if (isSupportedVideoEncoder(v)) {
									setEncoder(v);
								}
							}}
						>
							<SelectTrigger
								id="format-select"
								className="cursor-pointer bg-zinc-800/50 border-zinc-700 hover:bg-zinc-800 hover:border-zinc-600"
							>
								<div className="flex items-center gap-2">
									<VideoFileIcon className="w-4 h-4 text-zinc-500" />
									<SelectValue placeholder="Select format" />
								</div>
							</SelectTrigger>
							<SelectContent className="bg-zinc-900 border-zinc-800">
								{SupportedVideoEncoders.map((f) => (
									<SelectItem
										className="cursor-pointer focus:bg-zinc-800 focus:text-zinc-100"
										value={f}
										key={f}
									>
										<div className="flex items-center gap-2">
											<span className="font-medium">
												{encoderLabels[f].label}
											</span>
											<span className="text-zinc-500 text-sm">
												{encoderLabels[f].desc}
											</span>
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>

				<Button
					type="button"
					className="w-full cursor-pointer bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium py-6"
					onClick={change}
					disabled={progressStatus === "processing"}
				>
					{progressStatus === "processing" ? (
						<ProgressStatus
							progress={progress}
							onCancel={async () => {
								await currentConversionRef.current?.cancel();
								setProgressStatus("idle");
							}}
						/>
					) : (
						<>start process</>
					)}
				</Button>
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
					{props.progress}% <span className="animate-pulse">processing...</span>
				</p>
				<Button
					type="button"
					className="w-full cursor-pointer bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium py-6"
					onClick={props.onCancel}
				>
					Cancel
				</Button>
			</DialogContent>
		</Dialog>
	);
}
