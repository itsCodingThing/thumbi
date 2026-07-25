import { atom, useAtom } from "jotai";
import { useState } from "react";
import { toast } from "sonner";
import { useFullScreenLoader } from "@/components/full-screen-loader";
import { FolderUploadIcon, ImageIcon, TransformIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { fileOpenDialog, fileSaveDialog } from "@/lib/file-dialog";

interface ImageFileState {
	filePath: string;
	fileName: string;
	fileSize: string;
}

const imageFile = atom<ImageFileState>({
	filePath: "",
	fileName: "",
	fileSize: "",
});

export function useImageFile() {
	return useAtom(imageFile);
}

export const SupportedImageFormats = [
	"png",
	"jpg",
	"jpeg",
	"webp",
	"gif",
	"bmp",
] as const;
export type ImageFormat = (typeof SupportedImageFormats)[number];

export default function ImageForm() {
	const { setScreenLoader } = useFullScreenLoader();
	const [imageFile, setImageFile] = useImageFile();
	const [destination, setDestination] = useState("");
	const [format, setFormat] = useState<ImageFormat>("png");

	const selectFile = async () => {
		try {
			const blob = await fileOpenDialog({
				multiple: false,
				directory: false,
				filters: [
					{
						name: "Images",
						extensions: [...SupportedImageFormats],
					},
				],
			});

			if (!blob) {
				return;
			}

			setImageFile({
				filePath: blob,
				fileName: blob.split(/[/\\]/).pop() || "Unknown",
				fileSize: "0",
			});
		} catch (error) {
			toast.error(`Unable to select image: ${error}`);
		}
	};

	const selectSave = async () => {
		try {
			const blob = await fileSaveDialog({
				filters: [
					{
						name: "Image",
						extensions: [format],
					},
				],
			});

			if (!blob) {
				return;
			}

			setDestination(blob);
		} catch (error) {
			toast.error("Unable to select destination path");
		}
	};

	const convertImage = async () => {
		setScreenLoader(true);

		try {
			toast.success(
				`Converting ${imageFile.fileName} to ${format.toUpperCase()}`,
			);
		} catch (error) {
			toast.error("Unable to convert image");
		}

		setScreenLoader(false);
	};

	const isDisabled = !imageFile.filePath || !destination;

	return (
		<div className="space-y-6">
			<Card className="overflow-hidden border-zinc-800/50 bg-zinc-900/30">
				{imageFile.filePath ? (
					<div className="p-5">
						<div className="flex items-start gap-4 mb-5">
							<div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30">
								<ImageIcon className="w-8 h-8 text-amber-400" />
							</div>
							<div className="flex-1 min-w-0">
								<h3 className="font-medium text-zinc-100 truncate">
									{imageFile.fileName}
								</h3>
								<p className="text-sm text-zinc-500">Image file ready</p>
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
					</div>
				) : (
					<button
						type="button"
						onClick={selectFile}
						className="w-full flex flex-col items-center justify-center py-12 px-4 cursor-pointer group"
					>
						<div className="p-4 rounded-2xl bg-zinc-800/50 group-hover:bg-amber-500/20 transition-colors duration-300 mb-4">
							<FolderUploadIcon className="w-10 h-10 text-zinc-500 group-hover:text-amber-400 transition-colors" />
						</div>
						<p className="text-zinc-300 font-medium mb-1">Select Image File</p>
						<p className="text-sm text-zinc-500">
							Click to browse or drag and drop
						</p>
					</button>
				)}
			</Card>

			{imageFile.filePath && (
				<Card className="border-zinc-800/50 bg-zinc-900/30">
					<CardHeader>
						<CardTitle className="text-zinc-100 flex items-center gap-2">
							<TransformIcon className="w-5 h-5 text-amber-400" />
							Convert Image
						</CardTitle>
						<CardDescription className="text-zinc-500">
							Transform your image to a different format
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="space-y-2">
							<label
								htmlFor="image-format"
								className="text-sm font-medium text-zinc-300"
							>
								Output Format
							</label>
							<div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
								{SupportedImageFormats.map((f) => (
									<button
										type="button"
										key={f}
										onClick={() => setFormat(f)}
										className={`px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
											format === f
												? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
												: "bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 border border-zinc-700/50"
										}`}
									>
										{f.toUpperCase()}
									</button>
								))}
							</div>
						</div>

						<div className="space-y-2">
							<label
								htmlFor="image-save"
								className="text-sm font-medium text-zinc-300"
							>
								Save Location
							</label>
							<div className="flex gap-2">
								<div className="flex-1 px-3 py-2.5 rounded-lg bg-zinc-800/50 border border-zinc-700/50 text-zinc-400 text-sm truncate">
									{destination || "No file selected"}
								</div>
								<Button
									type="button"
									id="image-save"
									variant="outline"
									className="cursor-pointer border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
									onClick={selectSave}
								>
									Save As
								</Button>
							</div>
						</div>

						<Button
							type="button"
							className="w-full cursor-pointer bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium py-6"
							onClick={convertImage}
							disabled={isDisabled}
						>
							{isDisabled
								? "Select an image and output location"
								: `Convert to ${format.toUpperCase()}`}
						</Button>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
