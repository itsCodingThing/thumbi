import {
	Input,
	ALL_FORMATS,
	BlobSource,
	UrlSource,
	Output,
	BufferTarget,
	Mp4OutputFormat,
	Conversion,
	QUALITY_VERY_LOW,
} from "mediabunny";

export async function compressFile(
	resource: File | string,
	config: { onProgress: (progress: number, processedTime: number) => void },
) {
	let currentConversion: Conversion | null = null;

	try {
		// Create a new input from the resource
		const source =
			resource instanceof File
				? new BlobSource(resource)
				: new UrlSource(resource);

		const input = new Input({
			source,
			formats: ALL_FORMATS, // Accept all formats
		});

		// Define the output file
		const output = new Output({
			target: new BufferTarget(),
			format: new Mp4OutputFormat(),
		});

		// Initialize the conversion process
		currentConversion = await Conversion.init({
			input,
			output,
			tracks: "primary", // Keep only one track per type
			video: {
				width: 320, // Height will be deduced automatically to retain aspect ratio
				bitrate: QUALITY_VERY_LOW,
			},
			audio: {
				codec: "opus",
				bitrate: QUALITY_VERY_LOW,
			},
		});

		if (!currentConversion.isValid) {
			console.info(currentConversion.discardedTracks);
			throw new Error(
				"Conversion is invalid and cannot be executed; see the console for more.",
			);
		}

		currentConversion.onProgress = (newProgress, newProcessedTime) => {
			config.onProgress(newProgress, newProcessedTime);
		};

		// Start the conversion process
		await currentConversion.execute();
	} catch (error) {
		console.error(error);
		await currentConversion?.cancel();
	}
}
