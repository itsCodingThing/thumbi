import { CgSpinnerTwo } from "react-icons/cg";
export {
	MdDriveFolderUpload as FolderUploadIcon,
	MdDriveFolderUpload as FolderOpenIcon,
	MdVideoFile as VideoFileIcon,
	MdAudioFile as AudioFileIcon,
	MdPictureAsPdf as PdfIcon,
	MdImage as ImageIcon,
	MdMovie as MovieIcon,
	MdHighQuality as QualityIcon,
	MdStorage as StorageIcon,
	MdTimer as TimerIcon,
	MdSpeed as SpeedIcon,
	MdGraphicEq as GraphicEqIcon,
	MdSettings as SettingsIcon,
	MdMovieCreation as MovieCreationIcon,
	MdRefresh as RefreshIcon,
	MdTransform as TransformIcon,
	MdPhotoSizeSelectLarge as PhotoSizeIcon,
} from "react-icons/md";

export const Spinner = () => {
	return <CgSpinnerTwo className="w-10 h-10 animate-spin" />;
};
