import { fileOpen } from "browser-fs-access";
import { atom, useAtom, useAtomValue } from "jotai";
import { ALL_FORMATS, BlobSource, Input, type PacketStats } from "mediabunny";
import { useEffect, useTransition } from "react";
import { toast } from "sonner";
import {
	FolderUploadIcon,
	ResolutionIcon,
	SpeedIcon,
	StorageIcon,
	TimerIcon,
	VideoFileIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

// TODO: need more stats
interface SourceFileState {
	blob: File | null;
	input: Input | null;
	isSourceSelected: boolean;
	stats: {
		name: string;
		size: number;
		height: number;
		width: number;
		startDuration: number;
		duration: number;
		codec: string;
		packetStats: PacketStats | null;
	};
}

export const sourceFileAtom = atom<SourceFileState>({
	blob: null,
	input: null,
	isSourceSelected: false,
	stats: {
		name: "",
		codec: "",
		size: 0,
		height: 0,
		width: 0,
		duration: 0,
		startDuration: 0,
		packetStats: null,
	},
});

export default function SourceFile() {
	const [sourceFile, setSourceFile] = useAtom(sourceFileAtom);
	const [isPending, startTransition] = useTransition();

	const selectFile = async () => {
		if (sourceFile.input) {
			sourceFile.input.dispose();
		}

		try {
			const blob = await fileOpen();

			const sourceInput = new Input({
				source: new BlobSource(blob),
				formats: ALL_FORMATS,
			});

			startTransition(async () => {
				try {
					if (!(await sourceInput.canRead())) {
						throw new Error("can not read format");
					}

					const track = await sourceInput.getPrimaryVideoTrack();
					if (!track) {
						throw new Error("no video track available");
					}

					const stats = {
						name: blob.name,
						size: blob.size,
						codec: (await track.getCodecParameterString()) ?? "",
						width: (await track.getDisplayWidth()) ?? 0,
						height: (await track.getDisplayHeight()) ?? 0,
						startDuration: (await track.getFirstTimestamp()) ?? 0,
						duration: (await track.computeDuration()) ?? 0,
						packetStats: (await track.computePacketStats(100)) ?? null,
					};

					setSourceFile({
						blob: blob,
						input: sourceInput,
						isSourceSelected: true,
						stats,
					});
				} catch (error) {
					toast.error(`${error}`);
				}
			});
		} catch (error) {
			toast.error(`${error}`);
		}
	};

	return (
		<Card className="overflow-hidden border-zinc-800/50 bg-zinc-900/30">
			{isPending ? (
				<Spinner />
			) : sourceFile.isSourceSelected ? (
				<SourceFileDetails onChange={selectFile} />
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
	);
}

function SourceFileDetails({ onChange }: { onChange: () => void }) {
	const sourceFile = useAtomValue(sourceFileAtom);

	return (
		<div className="p-5">
			<div className="flex items-start gap-4 mb-5">
				<div className="p-3 rounded-xl bg-linear-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30">
					<VideoFileIcon className="w-8 h-8 text-violet-400" />
				</div>
				<div className="flex-1 min-w-0">
					<h3 className="font-medium text-zinc-100 truncate">
						{sourceFile.stats.name}
					</h3>
					<p className="text-sm text-zinc-500">Video file ready</p>
				</div>
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="cursor-pointer border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
					onClick={() => onChange()}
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
							{(sourceFile.stats.size / (1024 * 1024)).toFixed(2)} mb
						</p>
					</div>
				</div>
				<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
					<TimerIcon className="w-4 h-4 text-zinc-500" />
					<div>
						<p className="text-xs text-zinc-500">Duration</p>
						<p className="text-sm font-medium text-zinc-200">
							{sourceFile.stats.duration.toFixed(2)} sec
						</p>
					</div>
				</div>
				<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
					<SpeedIcon className="w-4 h-4 text-zinc-500" />
					<div>
						<p className="text-xs text-zinc-500">FPS</p>
						<p className="text-sm font-medium text-zinc-200">
							{Math.ceil(sourceFile.stats.packetStats?.averagePacketRate ?? 0)}
						</p>
					</div>
				</div>
				<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
					<ResolutionIcon className="w-4 h-4 text-zinc-500" />
					<div>
						<p className="text-xs text-zinc-500">Resolution</p>
						<p className="text-sm font-medium text-zinc-200">
							{sourceFile.stats.width} x {sourceFile.stats.height}
						</p>
					</div>
				</div>
				<div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-800/40">
					<VideoFileIcon className="w-4 h-4 text-zinc-500" />
					<div>
						<p className="text-xs text-zinc-500">Codec</p>
						<p className="text-sm font-medium text-zinc-200 uppercase">
							{sourceFile.stats.codec}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
