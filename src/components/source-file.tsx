import { atom, useAtom } from "jotai";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fileOpen } from "@/lib/file-dialog";
import { type FileInfo, probeVideo } from "@/lib/ffmpeg";
import { useTransition } from "react";
import { Switch } from "@/components/ui/switch";
import {
	FolderUploadIcon,
	VideoFileIcon,
	StorageIcon,
	TimerIcon,
	SpeedIcon,
} from "@/components/icons";

interface SourceFileState {
	filePath: string;
	fileInfo: FileInfo | null;
	enableHA: boolean;
}

const sourceFile = atom<SourceFileState>({
	filePath: "",
	fileInfo: null,
	enableHA: false,
});

export function useSourceFile() {
	return useAtom(sourceFile);
}

function formatFileSize(bytes: string): string {
	const mb = Number(bytes);
	if (mb >= 1024) {
		return `${(mb / 1024).toFixed(2)} GB`;
	}
	return `${mb.toFixed(2)} MB`;
}

function formatDuration(seconds: string): string {
	const secs = Number(seconds) * 60;
	const mins = Math.floor(secs / 60);
	const remainingSecs = Math.floor(secs % 60);
	if (mins >= 60) {
		const hours = Math.floor(mins / 60);
		const remainingMins = mins % 60;
		return `${hours}h ${remainingMins}m ${remainingSecs}s`;
	}
	return `${mins}m ${remainingSecs}s`;
}

export default function SourceFile() {
	const [sourceFile, setSourceFile] = useSourceFile();
	const [isPending, startTransition] = useTransition();

	const selectFile = async () => {
		try {
			const blob = await fileOpen({
				multiple: false,
				directory: false,
			});

			if (!blob) {
				throw new Error("no path");
			}

			startTransition(async () => {
				try {
					const result = await probeVideo(blob);
					setSourceFile((file) => ({ ...file, fileInfo: result }));
				} catch (error) {
					toast.error(`Unable to probe file: ${error}`);
				}
			});

			setSourceFile((file) => ({ ...file, filePath: blob }));
		} catch (error) {
			toast.error(`Unable to select path: ${error}`);
		}
	};

	const fileName =
		sourceFile.fileInfo?.format.filename.split(/[/\\]/).pop() || "";

	return (
		<div className="space-y-4">
			{/* Video Details */}
			<Card className="overflow-hidden border-zinc-800/50 bg-zinc-900/30">
				{isPending ? (
					<div className="flex flex-col items-center justify-center py-12 text-zinc-500">
						<div className="w-8 h-8 border-2 border-zinc-600 border-t-violet-500 rounded-full animate-spin mb-3" />
						<p className="text-sm">Loading file info...</p>
					</div>
				) : sourceFile.fileInfo ? (
					<div className="p-5">
						<div className="flex items-start gap-4 mb-5">
							<div className="p-3 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30">
								<VideoFileIcon className="w-8 h-8 text-violet-400" />
							</div>
							<div className="flex-1 min-w-0">
								<h3 className="font-medium text-zinc-100 truncate">
									{fileName}
								</h3>
								<p className="text-sm text-zinc-500">Video file ready</p>
							</div>
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="cursor-pointer border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
								onClick={selectFile}
							>
								<FolderUploadIcon className="w-4 h-4 mr-1.5" />
								Change
							</Button>
						</div>

						<div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
							<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
								<StorageIcon className="w-4 h-4 text-zinc-500" />
								<div>
									<p className="text-xs text-zinc-500">Size</p>
									<p className="text-sm font-medium text-zinc-200">
										{formatFileSize(sourceFile.fileInfo.format.size)}
									</p>
								</div>
							</div>
							<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
								<TimerIcon className="w-4 h-4 text-zinc-500" />
								<div>
									<p className="text-xs text-zinc-500">Duration</p>
									<p className="text-sm font-medium text-zinc-200">
										{formatDuration(sourceFile.fileInfo.format.duration)}
									</p>
								</div>
							</div>
							<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
								<SpeedIcon className="w-4 h-4 text-zinc-500" />
								<div>
									<p className="text-xs text-zinc-500">FPS</p>
									<p className="text-sm font-medium text-zinc-200">
										{sourceFile.fileInfo.format.fps}
									</p>
								</div>
							</div>
							<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
								<VideoFileIcon className="w-4 h-4 text-zinc-500" />
								<div>
									<p className="text-xs text-zinc-500">Format</p>
									<p className="text-sm font-medium text-zinc-200 uppercase">
										{sourceFile.fileInfo.format.format_name?.split(",")[0]}
									</p>
								</div>
							</div>
						</div>
					</div>
				) : (
					<button
						type="button"
						onClick={selectFile}
						className="w-full flex flex-col items-center justify-center py-12 px-4 cursor-pointer group"
					>
						<div className="p-4 rounded-2xl bg-zinc-800/50 group-hover:bg-violet-500/20 transition-colors duration-300 mb-4">
							<FolderUploadIcon className="w-10 h-10 text-zinc-500 group-hover:text-violet-400 transition-colors" />
						</div>
						<p className="text-zinc-300 font-medium mb-1">Select Video File</p>
						<p className="text-sm text-zinc-500">
							Click to browse or drag and drop
						</p>
					</button>
				)}
			</Card>

			{/* Hardware Acceleration */}
			<Card className="border-zinc-800/50 bg-zinc-900/30">
				<div className="flex items-center justify-between p-4">
					<div className="flex items-center gap-3">
						<div className="p-2 rounded-lg bg-amber-500/10">
							<SpeedIcon className="w-4 h-4 text-amber-400" />
						</div>
						<div>
							<p className="text-sm font-medium text-zinc-200">
								Hardware Acceleration
							</p>
							<p className="text-xs text-zinc-500">
								Use GPU for faster processing
							</p>
						</div>
					</div>
					<Switch
						id="gpu"
						className="cursor-pointer data-[state=checked]:bg-violet-500"
						onCheckedChange={(checked) => {
							setSourceFile((prev) => ({ ...prev, enableHA: checked }));
						}}
					/>
				</div>
			</Card>
		</div>
	);
}
